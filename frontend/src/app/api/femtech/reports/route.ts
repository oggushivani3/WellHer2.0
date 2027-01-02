import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  MAX_HEALTH_REPORT_BYTES,
  detectAllowedMimeFromBytes,
  extractTextFromPdfBuffer,
  generateReportExplanation,
  isReportAiConfigured,
  listUserHealthReports,
  parseLabMeasurementsFromText,
  sanitizeFileName,
  serializeReportDetail,
} from "@/lib/femtech-reports";
import { connectToDatabase } from "@/lib/mongodb";
import { isValidIsoCalendarDate } from "@/lib/validations/femtech";
import FemtechHealthReport from "@/models/femtechHealthReport";
import type {
  HealthReportDetailData,
  HealthReportExtractionStatus,
  HealthReportsListData,
} from "@/types/femtech";

/**
 * GET /api/femtech/reports
 * Returns metadata for medical reports belonging strictly to the authenticated userId.
 * Never returns another user's records or binary payloads in the list endpoint.
 */
export async function GET() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  try {
    const reports = await listUserHealthReports(authResult.userId);
    const data: HealthReportsListData = {
      reports,
      aiConfigured: isReportAiConfigured(),
    };
    return jsonSuccess(data, "Health reports loaded successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/reports] GET failed: ${name}`);
    return jsonError("Unable to load health reports right now.", 500);
  }
}

/**
 * POST /api/femtech/reports
 * Accepts multipart/form-data (`file`, optional `title`, `reportDate`, `notes`),
 * validates real file bytes (PDF, PNG, JPG <= 4 MB), extracts text conservatively,
 * optionally requests terminology explanations from configured Groq models, and stores
 * strictly under the authenticated server session's userId.
 */
export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  try {
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return jsonError("Please submit a valid multipart form upload.", 400);
    }

    if (formData.has("userId")) {
      return jsonError("Client-supplied userId is not permitted.", 400);
    }

    const uploaded = formData.get("file");
    if (!(uploaded instanceof File)) {
      return jsonError("Please choose a PDF, PNG, or JPG file to upload.", 400);
    }

    if (uploaded.size <= 0) {
      return jsonError("The selected file appears to be empty.", 400);
    }

    if (uploaded.size > MAX_HEALTH_REPORT_BYTES) {
      return jsonError("File exceeds the 4 MB upload limit. Please compress or choose a smaller file.", 413);
    }

    const arrayBuffer = await uploaded.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    const verifiedMime = detectAllowedMimeFromBytes(fileBuffer);
    if (!verifiedMime) {
      return jsonError(
        "Unsupported file format. Only genuine PDF, PNG, and JPG/JPEG files are allowed.",
        400
      );
    }

    const originalFileName = sanitizeFileName(uploaded.name || "report");
    const rawTitle = String(formData.get("title") ?? "").trim();
    const defaultTitle = originalFileName.replace(/\.[^.]+$/, "").slice(0, 120) || "Health Report";
    const title = (rawTitle || defaultTitle).slice(0, 120);

    const rawReportDate = String(formData.get("reportDate") ?? "").trim();
    let reportDate: string | null = null;
    if (rawReportDate) {
      if (!isValidIsoCalendarDate(rawReportDate)) {
        return jsonError("Please provide a valid report date (YYYY-MM-DD).", 400);
      }
      reportDate = rawReportDate;
    }

    const notes = String(formData.get("notes") ?? "").trim().slice(0, 500);

    // Real conservative text extraction (never invents missing values).
    let extractedText = "";
    let extractionStatus: HealthReportExtractionStatus = "no-text-found";
    if (verifiedMime === "application/pdf") {
      extractedText = extractTextFromPdfBuffer(fileBuffer);
      extractionStatus = extractedText.length > 0 ? "extracted" : "no-text-found";
    } else {
      extractionStatus = "image-requires-vision-ai";
    }

    const parsedItems =
      extractedText.length > 0 ? parseLabMeasurementsFromText(extractedText) : [];

    // AI terminology explanations use the server-side Groq API key only.
    const aiResult = await generateReportExplanation({
      extractedText,
      mimeType: verifiedMime,
      fileBuffer: verifiedMime === "application/pdf" ? undefined : fileBuffer,
    });

    await connectToDatabase();

    const created = await FemtechHealthReport.create({
      userId: new Types.ObjectId(authResult.userId),
      title,
      reportDate,
      notes,
      originalFileName,
      mimeType: verifiedMime,
      fileSizeBytes: fileBuffer.length,
      fileData: fileBuffer,
      extractedText,
      extractionStatus,
      parsedItems,
      aiExplanation: aiResult.explanation,
      aiStatus: aiResult.status,
      aiProvider: aiResult.provider,
    });

    const data: HealthReportDetailData = {
      report: serializeReportDetail(created),
      aiConfigured: isReportAiConfigured(),
    };

    return jsonSuccess(data, "Health report uploaded successfully", 201);
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/reports] POST failed: ${name}`);
    return jsonError("Unable to upload health report right now.", 500);
  }
}
