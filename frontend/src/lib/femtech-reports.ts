import zlib from "node:zlib";
import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import FemtechHealthReport, {
  type IFemtechHealthReport,
} from "@/models/femtechHealthReport";
import {
  askGrokNutritionText,
  askGroqVisionText,
  isGrokConfigured,
} from "@/lib/nutriher/grok";
import type {
  HealthReportAiStatus,
  HealthReportDetail,
  HealthReportExtractionStatus,
  HealthReportLabItem,
  HealthReportLabStatus,
  HealthReportMimeType,
  HealthReportSummary,
} from "@/types/femtech";

/** 4 MB limit fits safely inside Vercel serverless payloads and MongoDB BSON limits. */
export const MAX_HEALTH_REPORT_BYTES = 4 * 1024 * 1024;
export const MAX_EXTRACTED_TEXT_LENGTH = 20000;

export function isReportAiConfigured(): boolean {
  return isGrokConfigured();
}

/**
 * Verifies real file content via magic bytes rather than trusting file extensions.
 */
export function detectAllowedMimeFromBytes(
  buffer: Buffer
): HealthReportMimeType | null {
  if (buffer.length < 8) return null;

  // PDF: %PDF-
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return "application/pdf";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  return null;
}

export function sanitizeFileName(rawName: string): string {
  const base = rawName.split(/[\\/]/).pop() ?? "report";
  const cleaned = base
    .replace(/[^\w.\- ()]/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || "report").slice(0, 140);
}

function unescapePdfLiteral(str: string): string {
  return str
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
    .replace(/\\([0-7]{1,3})/g, (_, oct: string) =>
      String.fromCharCode(parseInt(oct, 8))
    );
}

function decodePdfHexString(hex: string): string {
  const cleaned = hex.replace(/\s+/g, "");
  if (cleaned.length < 2) return "";
  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length - 1; i += 2) {
    const val = parseInt(cleaned.slice(i, i + 2), 16);
    if (!Number.isNaN(val)) bytes.push(val);
  }
  // UTF-16BE BOM check (common in modern exported lab PDFs).
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = "";
    for (let i = 2; i < bytes.length - 1; i += 2) {
      const code = (bytes[i] << 8) | bytes[i + 1];
      if (code >= 32 || code === 10 || code === 9) {
        out += String.fromCharCode(code);
      }
    }
    return out;
  }
  return bytes
    .filter((b) => (b >= 32 && b <= 126) || b === 10 || b === 9)
    .map((b) => String.fromCharCode(b))
    .join("");
}

function extractTextFromPdfContentStream(content: string): string[] {
  const chunks: string[] = [];
  const btRegex = /BT([\s\S]*?)ET/g;
  let btMatch: RegExpExecArray | null;

  while ((btMatch = btRegex.exec(content)) !== null) {
    const block = btMatch[1];
    // Handle literal strings followed by Tj / ' / "
    const literalTj = /\(((?:\\.|[^\\()])*)\)\s*(?:Tj|'|")/g;
    let m: RegExpExecArray | null;
    while ((m = literalTj.exec(block)) !== null) {
      const decoded = unescapePdfLiteral(m[1]).trim();
      if (decoded) chunks.push(decoded);
    }

    // Handle hex strings followed by Tj
    const hexTj = /<([0-9A-Fa-f\s]+)>\s*Tj/g;
    while ((m = hexTj.exec(block)) !== null) {
      const decoded = decodePdfHexString(m[1]).trim();
      if (decoded) chunks.push(decoded);
    }

    // Handle TJ arrays containing literals, hex strings, and kerning numbers
    const tjArray = /\[([\s\S]*?)\]\s*TJ/g;
    while ((m = tjArray.exec(block)) !== null) {
      const inner = m[1];
      const itemRegex = /\(((?:\\.|[^\\()])*)\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)/g;
      let line = "";
      let item: RegExpExecArray | null;
      while ((item = itemRegex.exec(inner)) !== null) {
        if (item[1] !== undefined) {
          line += unescapePdfLiteral(item[1]);
        } else if (item[2] !== undefined) {
          line += decodePdfHexString(item[2]);
        } else if (item[3] !== undefined) {
          const kern = Number(item[3]);
          if (kern < -180) line += " ";
        }
      }
      const trimmed = line.replace(/\s+/g, " ").trim();
      if (trimmed) chunks.push(trimmed);
    }
    if (chunks.length > 0 && chunks[chunks.length - 1] !== "\n") {
      chunks.push("\n");
    }
  }

  return chunks;
}

/**
 * Zero-dependency server-side PDF text extractor for standard digital PDFs.
 * Honestly returns empty string on scanned/image-only PDFs (never fabricates text).
 */
export function extractTextFromPdfBuffer(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const pieces: string[] = [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(raw)) !== null) {
    const startIdx = match.index;
    const headerSlice = raw.slice(Math.max(0, startIdx - 260), startIdx);
    const streamBytes = Buffer.from(match[1], "latin1");

    let decodedContent = "";
    if (/\/FlateDecode\b/.test(headerSlice)) {
      try {
        decodedContent = zlib.inflateSync(streamBytes).toString("latin1");
      } catch {
        try {
          decodedContent = zlib.inflateRawSync(streamBytes).toString("latin1");
        } catch {
          continue;
        }
      }
    } else if (!/\/Image\b|\/DCTDecode\b|\/JPXDecode\b/.test(headerSlice)) {
      decodedContent = streamBytes.toString("latin1");
    }

    if (decodedContent.includes("BT") && decodedContent.includes("ET")) {
      pieces.push(...extractTextFromPdfContentStream(decodedContent));
    }
  }

  const normalized = pieces
    .join(" ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // Reject binary-looking garbage if stream encoding used custom CMap/fonts.
  const printableChars = normalized.replace(/[^A-Za-z0-9.,:%/()\-+\s]/g, "").length;
  if (normalized.length < 12 || printableChars / Math.max(1, normalized.length) < 0.6) {
    return "";
  }

  return normalized.slice(0, MAX_EXTRACTED_TEXT_LENGTH);
}

const LAB_UNIT_REGEX =
  /^(?:g\/dL|mg\/dL|mmol\/L|mol\/L|umol\/L|µmol\/L|IU\/L|IU\/mL|mIU\/L|mIU\/mL|uIU\/mL|µIU\/mL|ng\/mL|ng\/dL|pg\/mL|pg\/dL|U\/L|%|fL|pg|mEq\/L|cells\/uL|cells\/µL|K\/uL|M\/uL|\/uL|\/µL|mm\/hr|sec)$/i;

/**
 * Compares a numeric observed value strictly against the laboratory reference range
 * printed in the same row of the report. Never invents reference ranges.
 */
export function evaluateLabStatus(
  rawValue: string,
  rawRange: string
): HealthReportLabStatus {
  const cleanedVal = rawValue.replace(/[<>=\s,]/g, "");
  const numericVal = Number(cleanedVal);
  if (!cleanedVal || Number.isNaN(numericVal)) return "undetermined";

  const isLessThanValue = rawValue.trim().startsWith("<");
  const isGreaterThanValue = rawValue.trim().startsWith(">");
  const range = rawRange.replace(/,/g, "").trim();
  if (!range) return "undetermined";

  // Range pattern: "12.0 - 15.5", "12.0–15.5", "12.0 to 15.5"
  const betweenMatch = range.match(
    /^(\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(\d+(?:\.\d+)?)$/i
  );
  if (betweenMatch) {
    const low = Number(betweenMatch[1]);
    const high = Number(betweenMatch[2]);
    if (Number.isNaN(low) || Number.isNaN(high) || low > high) {
      return "undetermined";
    }
    if (isLessThanValue) {
      return numericVal <= high ? "within-range" : "undetermined";
    }
    if (isGreaterThanValue) {
      return numericVal >= low ? "undetermined" : "low";
    }
    if (numericVal < low) return "low";
    if (numericVal > high) return "high";
    return "within-range";
  }

  // Upper-bound only: "< 200", "<= 200"
  const upperMatch = range.match(/^<=?\s*(\d+(?:\.\d+)?)$/);
  if (upperMatch) {
    const max = Number(upperMatch[1]);
    if (Number.isNaN(max)) return "undetermined";
    if (isGreaterThanValue) return numericVal >= max ? "high" : "undetermined";
    return numericVal > max ? "high" : "within-range";
  }

  // Lower-bound only: "> 40", ">= 40"
  const lowerMatch = range.match(/^>=?\s*(\d+(?:\.\d+)?)$/);
  if (lowerMatch) {
    const min = Number(lowerMatch[1]);
    if (Number.isNaN(min)) return "undetermined";
    if (isLessThanValue) return numericVal <= min ? "low" : "undetermined";
    return numericVal < min ? "low" : "within-range";
  }

  return "undetermined";
}

const LINE_LAB_PATTERN =
  /^([A-Za-z][A-Za-z0-9\s\-()/.,]{2,55}?)\s{1,6}(<?\s*\d+(?:\.\d+)?|>\s*\d+(?:\.\d+)?)\s*([A-Za-zµ/%]+(?:\/[A-Za-zµ]+)?)?(?:\s{1,6}(?:Ref(?:erence)?[:\s]*)?(\d+(?:\.\d+)?\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?|[<>]=?\s*\d+(?:\.\d+)?))?$/i;

const IGNORED_TEST_WORDS = /^(page|date|time|age|phone|tel|id|bill|patient|doctor|ref|sample|lab|report|mrn|uhid|order|dob)$/i;

/**
 * Conservatively identifies test names, values, units, and reference ranges ONLY
 * from lines actually present in extracted report text. Never invents values.
 */
export function parseLabMeasurementsFromText(
  text: string
): HealthReportLabItem[] {
  if (!text.trim()) return [];
  const results: HealthReportLabItem[] = [];
  const seen = new Set<string>();

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+/g, " ").trim();
    if (line.length < 6 || line.length > 180) continue;

    const match = line.match(LINE_LAB_PATTERN);
    if (!match) continue;

    const testName = match[1].replace(/[:\-]+$/, "").trim();
    const value = match[2].replace(/\s+/g, "").trim();
    const rawUnit = (match[3] ?? "").trim();
    const referenceRange = (match[4] ?? "").trim();

    if (
      testName.length < 3 ||
      IGNORED_TEST_WORDS.test(testName.split(/\s+/)[0]) ||
      (rawUnit && !LAB_UNIT_REGEX.test(rawUnit)) ||
      (!rawUnit && !referenceRange)
    ) {
      continue;
    }

    const dedupeKey = `${testName.toLowerCase()}|${value}|${rawUnit.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    results.push({
      testName: testName.slice(0, 120),
      value: value.slice(0, 40),
      unit: rawUnit.slice(0, 30),
      referenceRange: referenceRange.slice(0, 60),
      status: evaluateLabStatus(value, referenceRange),
      rawLine: line.slice(0, 220),
    });

    if (results.length >= 40) break;
  }

  return results;
}

/**
 * Uses Groq text or vision models (server-only) to explain report terminology.
 */
export async function generateReportExplanation(params: {
  extractedText: string;
  mimeType: HealthReportMimeType;
  fileBuffer?: Buffer;
}): Promise<{
  status: HealthReportAiStatus;
  explanation: string;
  provider: "groq" | "xai-grok" | "none";
  visionText?: string;
}> {
  if (!isReportAiConfigured()) {
    return {
      status: "not-configured",
      explanation: "",
      provider: "none",
    };
  }

  const isImage =
    params.mimeType === "image/png" || params.mimeType === "image/jpeg";

  if (isImage && !params.fileBuffer) {
    return {
      status: "error",
      explanation: "",
      provider: "none",
    };
  }

  if (!isImage && !params.extractedText.trim()) {
    return {
      status: "no-text",
      explanation: "",
      provider: "none",
    };
  }

  const systemPrompt =
    "You are an educational health-literacy assistant inside WellHer CyclHer. Explain medical terms and lab test names found in the user's report using simple, calm everyday language. Rules: (1) Only discuss tests and values explicitly present in the report. Never invent missing results or reference ranges. (2) Do NOT diagnose conditions, predict diseases, or prescribe medications/treatment. (3) Keep it concise with bullet points: What each test generally measures, any terms explained simply, and neutral questions to ask a doctor. (4) End with a one-line reminder that this is informational only and not a medical diagnosis.";

  try {
    const result =
      isImage && params.fileBuffer
        ? await askGroqVisionText(
            systemPrompt,
            "Read clearly visible lab test names and values from this report image. Explain the terms simply without diagnosing.",
            `data:${params.mimeType};base64,${params.fileBuffer.toString("base64")}`,
            750
          )
        : await askGrokNutritionText(
            systemPrompt,
            `Explain the medical terminology and listed test names from this extracted report text. Do not diagnose or invent missing values:\n\n${params.extractedText.slice(0, 12000)}`,
            { maxTokens: 750 }
          );

    if (!result.ok || !result.text.trim()) {
      return {
        status: "error",
        explanation: "",
        provider: "none",
      };
    }

    return {
      status: "explained",
      explanation: result.text.trim().slice(0, 5800),
      provider: "groq",
    };
  } catch (error) {
    console.error(
      "[femtech/reports] Groq explanation failed:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return {
      status: "error",
      explanation: "",
      provider: "none",
    };
  }
}

type SerializableReportDoc = Pick<
  IFemtechHealthReport,
  | "title"
  | "reportDate"
  | "notes"
  | "originalFileName"
  | "mimeType"
  | "fileSizeBytes"
  | "extractedText"
  | "extractionStatus"
  | "parsedItems"
  | "aiExplanation"
  | "aiStatus"
  | "aiProvider"
  | "createdAt"
  | "updatedAt"
> & {
  _id: { toString(): string };
};

export function serializeReportSummary(
  doc: Omit<SerializableReportDoc, "notes" | "extractedText" | "aiExplanation" | "aiProvider">
): HealthReportSummary {
  return {
    id: doc._id.toString(),
    title: doc.title,
    reportDate: doc.reportDate ?? null,
    originalFileName: doc.originalFileName,
    mimeType: doc.mimeType,
    fileSizeBytes: doc.fileSizeBytes,
    extractionStatus: doc.extractionStatus as HealthReportExtractionStatus,
    extractedCount: Array.isArray(doc.parsedItems) ? doc.parsedItems.length : 0,
    aiStatus: doc.aiStatus as HealthReportAiStatus,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

export function serializeReportDetail(
  doc: SerializableReportDoc
): HealthReportDetail {
  return {
    ...serializeReportSummary(doc),
    notes: doc.notes ?? "",
    extractedText: doc.extractedText ?? "",
    parsedItems: Array.isArray(doc.parsedItems)
      ? doc.parsedItems.map((item) => ({
          testName: item.testName,
          value: item.value,
          unit: item.unit ?? "",
          referenceRange: item.referenceRange ?? "",
          status:
            item.status === "high" ||
            item.status === "low" ||
            item.status === "within-range" ||
            item.status === "undetermined"
              ? item.status
              : evaluateLabStatus(item.value, item.referenceRange ?? ""),
          rawLine: item.rawLine ?? "",
        }))
      : [],
    aiExplanation: doc.aiExplanation ?? "",
    aiProvider:
      doc.aiProvider === "groq" || doc.aiProvider === "xai-grok"
        ? doc.aiProvider
        : "none",
  };
}

export async function listUserHealthReports(
  userId: string
): Promise<HealthReportSummary[]> {
  if (!Types.ObjectId.isValid(userId)) {
    return [];
  }

  await connectToDatabase();

  const docs = await FemtechHealthReport.find({
    userId: new Types.ObjectId(userId),
  })
    .select(
      "title reportDate originalFileName mimeType fileSizeBytes extractionStatus parsedItems aiStatus createdAt updatedAt"
    )
    .sort({ createdAt: -1 })
    .lean();

  return docs.map(serializeReportSummary);
}
