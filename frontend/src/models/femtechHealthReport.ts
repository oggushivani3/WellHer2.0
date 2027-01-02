import mongoose, {
  Schema,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import {
  HEALTH_REPORT_MIME_TYPES,
  type HealthReportAiStatus,
  type HealthReportExtractionStatus,
  type HealthReportLabItem,
  type HealthReportMimeType,
} from "@/types/femtech";

export interface IFemtechHealthReport {
  userId: Types.ObjectId;
  title: string;
  reportDate: string | null;
  notes: string;
  originalFileName: string;
  mimeType: HealthReportMimeType;
  fileSizeBytes: number;
  fileData: Buffer;
  extractedText: string;
  extractionStatus: HealthReportExtractionStatus;
  parsedItems: HealthReportLabItem[];
  aiExplanation: string;
  aiStatus: HealthReportAiStatus;
  aiProvider: "groq" | "xai-grok" | "none";
  createdAt: Date;
  updatedAt: Date;
}

export type FemtechHealthReportDocument = HydratedDocument<IFemtechHealthReport>;

const labItemSchema = new Schema<HealthReportLabItem>(
  {
    testName: { type: String, required: true, trim: true, maxlength: 140 },
    value: { type: String, required: true, trim: true, maxlength: 40 },
    unit: { type: String, default: "", trim: true, maxlength: 40 },
    referenceRange: { type: String, default: "", trim: true, maxlength: 80 },
    status: {
      type: String,
      enum: ["high", "low", "within-range", "undetermined"],
      default: "undetermined",
    },
    rawLine: { type: String, default: "", trim: true, maxlength: 260 },
  },
  { _id: false }
);

const femtechHealthReportSchema = new Schema<IFemtechHealthReport>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Authenticated user is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Report title is required"],
      trim: true,
      maxlength: 120,
    },
    reportDate: {
      type: String,
      default: null,
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    originalFileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    mimeType: {
      type: String,
      required: true,
      enum: HEALTH_REPORT_MIME_TYPES,
    },
    fileSizeBytes: {
      type: Number,
      required: true,
      min: 1,
      max: 4 * 1024 * 1024,
    },
    // Stored as binary buffer and excluded from default queries so metadata lists stay fast.
    fileData: {
      type: Buffer,
      required: true,
      select: false,
    },
    extractedText: {
      type: String,
      default: "",
      maxlength: 25000,
    },
    extractionStatus: {
      type: String,
      required: true,
      enum: ["extracted", "no-text-found", "image-requires-vision-ai", "unsupported"],
      default: "no-text-found",
    },
    parsedItems: {
      type: [labItemSchema],
      default: [],
    },
    aiExplanation: {
      type: String,
      default: "",
      maxlength: 6000,
    },
    aiStatus: {
      type: String,
      required: true,
      enum: ["explained", "not-configured", "no-text", "error"],
      default: "not-configured",
    },
    aiProvider: {
      type: String,
      required: true,
      enum: ["groq", "xai-grok", "none"],
      default: "none",
    },
  },
  {
    timestamps: true,
    collection: "femtech_health_reports",
  }
);

femtechHealthReportSchema.index({ userId: 1, createdAt: -1 });

const FemtechHealthReport: Model<IFemtechHealthReport> =
  (mongoose.models.FemtechHealthReport as
    | Model<IFemtechHealthReport>
    | undefined) ??
  mongoose.model<IFemtechHealthReport>(
    "FemtechHealthReport",
    femtechHealthReportSchema
  );

export default FemtechHealthReport;
