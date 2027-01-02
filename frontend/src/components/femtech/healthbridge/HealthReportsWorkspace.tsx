"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ExternalLink,
  FileImage,
  FileText,
  Info,
  Loader2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Upload,
} from "lucide-react";
import type { ApiResponse } from "@/types/api";
import type {
  HealthReportDeleteData,
  HealthReportDetail,
  HealthReportDetailData,
  HealthReportLabStatus,
  HealthReportSummary,
  HealthReportsListData,
} from "@/types/femtech";

const LAB_STATUS_META: Record<
  HealthReportLabStatus,
  { label: string; badgeClass: string }
> = {
  high: {
    label: "High",
    badgeClass: "border-[#E9C9C5] bg-[#FDF2F0] text-[#8A342D]",
  },
  low: {
    label: "Low",
    badgeClass: "border-[#EAD3BD] bg-[#FBF3EA] text-[#9A6332]",
  },
  "within-range": {
    label: "Within range",
    badgeClass: "border-[#BCD7C8] bg-[#EFF7F2] text-[#2D5942]",
  },
  undetermined: {
    label: "Range unclear",
    badgeClass: "border-[#EDE0DE] bg-[#FAF4F2] text-[#6E5960]",
  },
};

const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateLabel(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function HealthReportsWorkspace() {
  const [reports, setReports] = useState<HealthReportSummary[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<HealthReportDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [reportDate, setReportDate] = useState("");
  const [notes, setNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadReportDetail = useCallback(async (id: string) => {
    setSelectedId(id);
    setLoadingDetail(true);
    setDetail(null);
    try {
      const res = await fetch(`/api/femtech/reports/${id}`, {
        cache: "no-store",
      });
      const json = (await res.json()) as ApiResponse<HealthReportDetailData>;
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.message || "Unable to open this report.",
        });
        return;
      }
      setDetail(json.data.report);
      setAiConfigured(json.data.aiConfigured);
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while loading report details.",
      });
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/femtech/reports", { cache: "no-store" })
      .then((res) =>
        res.json().then((json: ApiResponse<HealthReportsListData>) => ({
          ok: res.ok,
          json,
        }))
      )
      .then(({ ok, json }) => {
        if (cancelled) return;
        if (!ok || !json.success) {
          setFeedback({
            type: "error",
            text: json.message || "Unable to load your health reports.",
          });
          return;
        }
        setReports(json.data.reports);
        setAiConfigured(json.data.aiConfigured);
      })
      .catch(() => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            text: "Network error while loading your saved reports.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingList(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFileChange = (file: File | null) => {
    setFeedback(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    const extOk =
      lower.endsWith(".pdf") ||
      lower.endsWith(".png") ||
      lower.endsWith(".jpg") ||
      lower.endsWith(".jpeg");

    if (!ACCEPTED_TYPES.includes(file.type) && !extOk) {
      setSelectedFile(null);
      setFeedback({
        type: "error",
        text: "Only PDF, PNG, and JPG/JPEG files are supported.",
      });
      return;
    }

    if (file.size > MAX_BYTES) {
      setSelectedFile(null);
      setFeedback({
        type: "error",
        text: "File is larger than the 4 MB limit. Please upload a smaller copy.",
      });
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, "").slice(0, 120));
    }
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!selectedFile) {
      setFeedback({
        type: "error",
        text: "Please select a PDF, PNG, or JPG report first.",
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (title.trim()) formData.append("title", title.trim());
      if (reportDate) formData.append("reportDate", reportDate);
      if (notes.trim()) formData.append("notes", notes.trim());

      const res = await fetch("/api/femtech/reports", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as ApiResponse<HealthReportDetailData>;

      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.message || "Unable to upload report right now.",
        });
        return;
      }

      const saved = json.data.report;
      setAiConfigured(json.data.aiConfigured);
      setReports((prev) => [saved, ...prev]);
      setSelectedId(saved.id);
      setDetail(saved);
      setSelectedFile(null);
      setTitle("");
      setReportDate("");
      setNotes("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFeedback({
        type: "success",
        text: "Report uploaded securely to your private account.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while uploading your report.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, reportTitle: string) => {
    const confirmed = window.confirm(
      `Permanently delete "${reportTitle}" from your private reports?`
    );
    if (!confirmed) return;

    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/femtech/reports/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as ApiResponse<HealthReportDeleteData>;
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.message || "Unable to delete this report.",
        });
        return;
      }

      setReports((prev) => prev.filter((item) => item.id !== id));
      if (selectedId === id) {
        setSelectedId(null);
        setDetail(null);
      }
      setFeedback({
        type: "success",
        text: "Report permanently deleted.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting your report.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/femtech"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#3D1833] shadow-xs transition-colors hover:bg-[#F7E0E4]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
            Back to CyclHer
          </Link>
          <Link
            href="/femtech/doctors"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
          >
            <Stethoscope className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
            Find a Doctor
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5DA] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#4A1D3D]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
          Private · Owner-Only Storage
        </span>
      </div>

      {/* Hero Header */}
      <header className="rounded-[2rem] border border-[#E8D5DA] bg-gradient-to-br from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] p-6 shadow-[0_16px_40px_-24px_rgba(61,24,51,0.18)] sm:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              HealthBridge · My Health Reports
            </p>
            <h1 className="font-display text-3xl font-semibold leading-tight text-[#3D1833] sm:text-4xl">
              Upload &amp; understand your reports
            </h1>
            <p className="text-sm leading-relaxed text-[#5E4752] sm:text-[15px]">
              Keep PDF, PNG, or JPG lab reports securely inside your private
              account. Digital PDFs are scanned for readable test names and
              values without ever inventing missing data.
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              aiConfigured
                ? "border-[#D8E1D3] bg-[#EFF4EC] text-[#3F6A3E]"
                : "border-[#EAD3BD] bg-[#FBF3EA] text-[#9A6332]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {aiConfigured
              ? "AI term explanations active"
              : "AI explanations unavailable (no GROQ_API_KEY)"}
          </span>
        </div>
      </header>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            feedback.type === "error"
              ? "border-[#E9C9C5] bg-[#FDF4F3] text-[#8A342D]"
              : "border-[#BCD7C8] bg-[#EFF7F2] text-[#2D5942]"
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Upload + History */}
        <div className="space-y-6 lg:col-span-5">
          {/* Upload Form */}
          <form
            onSubmit={handleUpload}
            className="space-y-4 rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] p-5 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.14)] sm:p-6"
          >
            <h2 className="font-display text-xl font-semibold text-[#3D1833]">
              Upload a Report
            </h2>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#DFC4CC] bg-[#FAF4F2] px-4 py-6 text-center transition-colors hover:border-[#8F3F5E] hover:bg-[#F8ECEE]">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F7E0E4] text-[#8F3F5E]">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[#3D1833] sm:text-sm">
                {selectedFile
                  ? selectedFile.name
                  : "Choose PDF, PNG, or JPG file"}
              </span>
              <span className="text-[11px] text-[#7A636C]">
                {selectedFile
                  ? `${formatFileSize(selectedFile.size)} · ready to upload`
                  : "Maximum size: 4 MB · verified server-side"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="report-title"
                  className="mb-1 block text-xs font-semibold text-[#3D1833]"
                >
                  Report title
                </label>
                <input
                  id="report-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Thyroid Panel or CBC Lab Report"
                  className="w-full rounded-xl border border-[#E5D3D6] bg-[#FAF4F2]/70 px-3.5 py-2 text-sm text-[#3D1833] placeholder:text-[#968089] focus:border-[#8F3F5E] focus:bg-[#FFFDFC] focus:outline-none focus:ring-2 focus:ring-[#F2CFD9]"
                />
              </div>

              <div>
                <label
                  htmlFor="report-date"
                  className="mb-1 block text-xs font-semibold text-[#3D1833]"
                >
                  Report date (optional)
                </label>
                <input
                  id="report-date"
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D3D6] bg-[#FAF4F2]/70 px-3.5 py-2 text-sm text-[#3D1833] focus:border-[#8F3F5E] focus:bg-[#FFFDFC] focus:outline-none focus:ring-2 focus:ring-[#F2CFD9]"
                />
              </div>

              <div>
                <label
                  htmlFor="report-notes"
                  className="mb-1 block text-xs font-semibold text-[#3D1833]"
                >
                  Personal notes (optional)
                </label>
                <textarea
                  id="report-notes"
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Questions to ask your doctor..."
                  className="w-full resize-none rounded-xl border border-[#E5D3D6] bg-[#FAF4F2]/70 px-3.5 py-2 text-sm text-[#3D1833] placeholder:text-[#968089] focus:border-[#8F3F5E] focus:bg-[#FFFDFC] focus:outline-none focus:ring-2 focus:ring-[#F2CFD9]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4A1D3D] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#36132C] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Uploading &amp; Reading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Save Report Securely
                </>
              )}
            </button>
          </form>

          {/* Report History List */}
          <section
            aria-label="Uploaded report history"
            className="space-y-3 rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] p-5 shadow-[0_12px_28px_-20px_rgba(61,24,51,0.14)] sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#3D1833]">
                Report History
              </h2>
              <span className="rounded-full bg-[#FAF4F2] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#8F3F5E]">
                {reports.length}
              </span>
            </div>

            {loadingList ? (
              <div className="space-y-2.5">
                <div className="h-16 rounded-2xl bg-[#FAF4F2] animate-pulse" />
                <div className="h-16 rounded-2xl bg-[#FAF4F2] animate-pulse" />
              </div>
            ) : reports.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#DFC4CC] bg-[#FAF4F2] px-4 py-6 text-center text-xs leading-relaxed text-[#6E5960]">
                No reports uploaded yet. Add a PDF, PNG, or JPG report above to
                keep your records in one private space.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {reports.map((item) => {
                  const isActive = selectedId === item.id;
                  const isPdf = item.mimeType === "application/pdf";
                  return (
                    <li
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-colors ${
                        isActive
                          ? "border-[#8F3F5E] bg-[#FBF0F3]"
                          : "border-[#EDE0DE] bg-[#FAF4F2]/70 hover:border-[#D7B9BE]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => void loadReportDetail(item.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7E0E4] text-[#8F3F5E]">
                          {isPdf ? (
                            <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                          ) : (
                            <FileImage className="h-4.5 w-4.5" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#3D1833]">
                            {item.title}
                          </p>
                          <p className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#7A636C]">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="h-3 w-3" aria-hidden="true" />
                              {formatDateLabel(item.createdAt)}
                            </span>
                            <span>{formatFileSize(item.fileSizeBytes)}</span>
                            {item.extractedCount > 0 && (
                              <span className="font-semibold text-[#8F3F5E]">
                                {item.extractedCount} values found
                              </span>
                            )}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        aria-label={`Delete ${item.title}`}
                        onClick={() => void handleDelete(item.id, item.title)}
                        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#8A342D] hover:bg-[#FDF4F3] disabled:opacity-50"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Viewer & Extracted Understanding */}
        <section
          aria-label="Report viewer and extracted information"
          className="lg:col-span-7"
        >
          {loadingDetail ? (
            <div className="flex h-80 items-center justify-center rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC]">
              <Loader2 className="h-6 w-6 animate-spin text-[#8F3F5E]" aria-hidden="true" />
            </div>
          ) : !detail ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-[#DFC4CC] bg-[#FFFDFC] p-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F7E0E4] text-[#8F3F5E]">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold text-[#3D1833]">
                Select a report to view details
              </h2>
              <p className="max-w-sm text-xs leading-relaxed text-[#6E5960] sm:text-sm">
                Upload a digital PDF, PNG, or JPG report on the left, or click
                any saved entry to preview the file and read extracted values.
              </p>
            </div>
          ) : (
            <div className="space-y-5 rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] p-5 shadow-[0_14px_34px_-22px_rgba(61,24,51,0.16)] sm:p-6">
              {/* Detail Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F2E5E8] pb-4">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-semibold text-[#3D1833]">
                    {detail.title}
                  </h2>
                  <p className="text-xs text-[#6E5960]">
                    {detail.originalFileName} · Uploaded{" "}
                    {formatDateLabel(detail.createdAt)}
                    {detail.reportDate ? ` · Report date: ${detail.reportDate}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/api/femtech/reports/${detail.id}/file`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-3.5 py-1.5 text-xs font-semibold text-[#3D1833] hover:bg-[#F7E0E4]"
                  >
                    Open File
                    <ExternalLink className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    disabled={deletingId === detail.id}
                    onClick={() => void handleDelete(detail.id, detail.title)}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E9C9C5] bg-[#FDF4F3] px-3.5 py-1.5 text-xs font-semibold text-[#8A342D] hover:bg-[#FAE7E5] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>

              {detail.notes && (
                <div className="rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-3.5 text-xs text-[#3D1833]">
                  <strong className="text-[#8F3F5E]">Your note: </strong>
                  {detail.notes}
                </div>
              )}

              {/* Original File Preview */}
              <div className="overflow-hidden rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2]">
                {detail.mimeType === "application/pdf" ? (
                  <iframe
                    src={`/api/femtech/reports/${detail.id}/file`}
                    title={`Preview of ${detail.title}`}
                    className="h-72 w-full bg-white"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`/api/femtech/reports/${detail.id}/file`}
                    alt={`Uploaded report preview: ${detail.title}`}
                    className="max-h-96 w-full object-contain bg-[#FAF4F2]"
                  />
                )}
              </div>

              {/* What Your Report Tells You (Strictly Factual Summary) */}
              {(() => {
                const highItems = detail.parsedItems.filter(
                  (row) => row.status === "high"
                );
                const lowItems = detail.parsedItems.filter(
                  (row) => row.status === "low"
                );
                const withinItems = detail.parsedItems.filter(
                  (row) => row.status === "within-range"
                );
                const undeterminedItems = detail.parsedItems.filter(
                  (row) => row.status === "undetermined"
                );
                const flaggedItems = [...highItems, ...lowItems];

                return (
                  <div className="space-y-3 rounded-2xl border border-[#E8D5DA] bg-gradient-to-br from-[#FAF4F2] via-[#F9ECEE] to-[#F5E4E7] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#3D1833]">
                        What Your Report Tells You
                      </h3>
                      <Link
                        href="/femtech/doctors"
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[#4A1D3D] px-3.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#36132C]"
                      >
                        <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                        Find a Doctor
                      </Link>
                    </div>

                    {detail.parsedItems.length > 0 ? (
                      <>
                        <p className="text-xs leading-relaxed text-[#4F3B45] sm:text-[13px]">
                          We detected{" "}
                          <strong className="text-[#3D1833]">
                            {detail.parsedItems.length}
                          </strong>{" "}
                          readable test{" "}
                          {detail.parsedItems.length === 1 ? "row" : "rows"}{" "}
                          from the uploaded report text:
                          {withinItems.length > 0
                            ? ` ${withinItems.length} within the printed reference range,`
                            : ""}
                          {highItems.length > 0
                            ? ` ${highItems.length} above (High),`
                            : ""}
                          {lowItems.length > 0
                            ? ` ${lowItems.length} below (Low),`
                            : ""}
                          {undeterminedItems.length > 0
                            ? ` ${undeterminedItems.length} without a determinable numeric range.`
                            : " based strictly on the ranges printed in your file."}
                        </p>

                        <div className="flex flex-wrap gap-2 text-[11px] font-semibold tabular-nums">
                          <span className="rounded-full border border-[#BCD7C8] bg-[#EFF7F2] px-3 py-1 text-[#2D5942]">
                            Within range: {withinItems.length}
                          </span>
                          <span className="rounded-full border border-[#E9C9C5] bg-[#FDF2F0] px-3 py-1 text-[#8A342D]">
                            High: {highItems.length}
                          </span>
                          <span className="rounded-full border border-[#EAD3BD] bg-[#FBF3EA] px-3 py-1 text-[#9A6332]">
                            Low: {lowItems.length}
                          </span>
                          {undeterminedItems.length > 0 && (
                            <span className="rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3 py-1 text-[#6E5960]">
                              Range unclear: {undeterminedItems.length}
                            </span>
                          )}
                        </div>

                        {flaggedItems.length > 0 && (
                          <div className="space-y-2 rounded-xl border border-[#E6C5CE] bg-[#FFFDFC]/90 p-3.5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F3F5E]">
                              Findings Worth Discussing with a Healthcare Professional
                            </p>
                            <ul className="space-y-1.5 text-xs text-[#3D1833]">
                              {flaggedItems.map((item, idx) => (
                                <li
                                  key={`${item.testName}-flag-${idx}`}
                                  className="flex flex-wrap items-center gap-x-2 gap-y-1"
                                >
                                  <span
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${LAB_STATUS_META[item.status].badgeClass}`}
                                  >
                                    {LAB_STATUS_META[item.status].label}
                                  </span>
                                  <span className="font-semibold">
                                    {item.testName}:
                                  </span>
                                  <span className="tabular-nums">
                                    {item.value} {item.unit}
                                  </span>
                                  {item.referenceRange && (
                                    <span className="text-[#6E5960]">
                                      (printed ref: {item.referenceRange})
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                            <p className="text-[11px] leading-relaxed text-[#6E5960]">
                              A single value outside a printed range does not
                              automatically mean a medical condition. Please
                              confirm every number against your original report
                              and discuss it with a qualified doctor who knows
                              your history.
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-xs leading-relaxed text-[#5E4752]">
                        {detail.extractionStatus === "image-requires-vision-ai"
                          ? "Vision AI is not configured for image reports on this server yet, so no lab values or summaries were generated. Please read the original image above or configure GROQ_API_KEY."
                          : "No structured test values could be extracted reliably from this PDF (it may be scanned or use custom font encoding), so no summary or status was invented. Review the original file with a healthcare professional."}
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* Identified Lab Values Table */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#3D1833]">
                    Detected Test Names &amp; Values
                  </h3>
                  <span className="text-[11px] font-medium text-[#7A636C]">
                    Verify against original file
                  </span>
                </div>

                {detail.parsedItems.length > 0 ? (
                  <div className="overflow-x-auto rounded-2xl border border-[#EDE0DE]">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                      <thead className="bg-[#FAF4F2] text-[#5C4450]">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">Test Name</th>
                          <th className="px-3.5 py-2.5 font-semibold">Observed Value</th>
                          <th className="px-3.5 py-2.5 font-semibold">Unit</th>
                          <th className="px-3.5 py-2.5 font-semibold">Reference Range</th>
                          <th className="px-3.5 py-2.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2E5E8] bg-[#FFFDFC] text-[#3D1833]">
                        {detail.parsedItems.map((row, idx) => {
                          const meta =
                            LAB_STATUS_META[row.status] ??
                            LAB_STATUS_META.undetermined;
                          return (
                            <tr key={`${row.testName}-${idx}`}>
                              <td className="px-3.5 py-2.5 font-medium">
                                {row.testName}
                              </td>
                              <td className="px-3.5 py-2.5 font-semibold tabular-nums text-[#4A1D3D]">
                                {row.value}
                              </td>
                              <td className="px-3.5 py-2.5 text-[#6E5960]">
                                {row.unit || "—"}
                              </td>
                              <td className="px-3.5 py-2.5 text-[#6E5960]">
                                {row.referenceRange || "—"}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span
                                  className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${meta.badgeClass}`}
                                >
                                  {meta.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-3 text-xs leading-relaxed text-[#6E5960]">
                    {detail.extractionStatus === "image-requires-vision-ai"
                      ? "This is an image report. No automated lab numbers were invented—please view the original image above or configure GROQ_API_KEY for vision-based terminology explanations."
                      : "No structured lab test rows could be reliably parsed from this document. Check the extracted text below or refer directly to the original file."}
                  </p>
                )}
              </div>

              {/* AI Terminology Explanation (strictly honest) */}
              <div className="space-y-2 rounded-2xl border border-[#EAD3BD] bg-[#FBF3EA] p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A6332]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Medical Terminology Explanation
                </p>

                {detail.aiStatus === "explained" && detail.aiExplanation ? (
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#3D1833] sm:text-[13px]">
                    {detail.aiExplanation}
                  </p>
                ) : detail.aiStatus === "not-configured" ? (
                  <p className="text-xs leading-relaxed text-[#5E4752]">
                    AI explanations are <strong>not active</strong> because{" "}
                    <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">
                      GROQ_API_KEY
                    </code>{" "}
                    is not configured on this server. No fake explanation was
                    generated.
                  </p>
                ) : detail.aiStatus === "no-text" ? (
                  <p className="text-xs leading-relaxed text-[#5E4752]">
                    No readable text was extracted from this PDF (it may be a
                    scanned image), so an automated explanation was skipped.
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-[#5E4752]">
                    The configured AI provider could not return an explanation
                    for this upload right now. Please review your original report
                    with a clinician.
                  </p>
                )}
              </div>

              {/* Raw Extracted Text */}
              {detail.extractedText && (
                <details className="rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-4">
                  <summary className="cursor-pointer text-xs font-semibold text-[#3D1833]">
                    View raw extracted text ({detail.extractedText.length}{" "}
                    characters)
                  </summary>
                  <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-[#FFFDFC] p-3 text-[11px] leading-relaxed text-[#4F3B45]">
                    {detail.extractedText}
                  </pre>
                </details>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Responsible Medical Notice */}
      <footer className="flex items-start gap-2.5 rounded-2xl border border-[#EDE0DE] bg-[#F5ECEA] px-5 py-4 text-xs leading-relaxed text-[#6E5960]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[#3D1833]">
            Informational Only — Not a Medical Diagnosis:{" "}
          </strong>
          Extracted text and optional AI explanations are for health literacy
          only and may miss or misread formatting. Always review your original
          report directly with a qualified healthcare professional.
        </p>
      </footer>
    </div>
  );
}
