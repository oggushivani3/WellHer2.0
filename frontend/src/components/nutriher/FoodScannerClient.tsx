"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, Info, Loader2, Upload } from "lucide-react";
import type { FoodScanResponse } from "@/lib/nutriher/ai-food-scanner";

interface FoodScannerClientProps {
  isPreview?: boolean;
  grokConfigured: boolean;
}

export function FoodScannerClient({
  isPreview = false,
  grokConfigured,
}: FoodScannerClientProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<FoodScanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    setError(null);
    setResult(null);
    if (!picked) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) {
      setError("Please choose a JPEG, PNG, or WebP meal photo.");
      return;
    }
    if (picked.size > 4 * 1024 * 1024) {
      setError("Please choose an image smaller than 4 MB.");
      return;
    }
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleScan = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) return;
    if (isPreview) {
      setError("Please log in (and enable AI consent in Profile & Privacy) to run photo analysis.");
      return;
    }

    setScanning(true);
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("note", note.trim());

      const response = await fetch("/api/nutriher/scanner", {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not scan this meal photo.");
        return;
      }
      setResult(json.data);
    } catch {
      setError("Network error while analyzing your photo.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-lavender-border bg-gradient-to-br from-lavender-soft/80 via-surface to-berry-soft/40 p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark">
          <Camera className="h-3.5 w-3.5" />
          Feature 4 · AI Food Scanner
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Estimate meals from a photograph
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Upload a clear meal photo (JPEG, PNG, or WebP, max 4 MB). Images are
          processed in memory only—never published publicly—and estimates
          always require your confirmation before logging.
        </p>
        <p className="inline-flex items-center gap-2 rounded-full bg-surface border border-line px-3.5 py-1 text-xs font-medium text-ink-muted">
          <Info className="h-3.5 w-3.5 text-berry" />
          {grokConfigured
            ? "Grok Vision API key detected on server"
            : "Waiting for XAI_API_KEY in frontend/.env.local — safe fallback active"}
        </p>
      </section>

      <form
        onSubmit={handleScan}
        className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-5"
      >
        <label className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-line-strong bg-cream/60 hover:bg-lavender-soft/30 transition-colors p-8 text-center cursor-pointer gap-3">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Selected meal preview"
              className="max-h-60 rounded-2xl object-contain border border-line"
            />
          ) : (
            <Upload className="h-8 w-8 text-lavender-dark" />
          )}
          <span className="text-sm font-semibold text-ink">
            {file ? file.name : "Tap to choose a meal photograph"}
          </span>
          <span className="text-xs text-ink-soft">
            JPEG, PNG, or WebP · Max 4 MB · Never saved publicly
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          Optional context (e.g., homemade with less oil, 2 idlis)
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Helps the estimator understand portions..."
            className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/40 px-4 text-base sm:text-sm font-normal"
          />
        </label>

        <button
          type="submit"
          disabled={!file || scanning}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-berry text-white px-7 text-sm font-semibold hover:bg-berry-dark disabled:opacity-50 cursor-pointer"
        >
          {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          {scanning ? "Analyzing photo..." : "Analyze meal photo"}
        </button>

        {error && (
          <p className="rounded-2xl border border-berry-border bg-berry-soft px-4 py-3 text-sm text-berry-dark font-medium">
            {error}
          </p>
        )}
      </form>

      {result && (
        <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">
              Estimated results
            </h2>
            <span className="rounded-full bg-lavender-soft border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark">
              {result.provider === "grok" ? "Live Grok Vision" : "Offline notice"}
            </span>
          </div>

          <p className="text-sm text-ink-muted">{result.confidenceNote}</p>

          {result.items.length > 0 && (
            <div className="space-y-2.5">
              {result.items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="rounded-2xl border border-line bg-cream/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-muted">
                      {item.portion} · P {item.proteinG}g · C {item.carbsG}g · F{" "}
                      {item.fatG}g · Fiber {item.fiberG}g
                    </p>
                  </div>
                  <span className="text-sm font-bold text-sage-dark">
                    ~{item.calories} kcal
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-ink-soft leading-relaxed">
            {result.disclaimer} Use the{" "}
            <Link href="/nutritech/diary" className="text-sage-dark font-semibold underline">
              Food Diary
            </Link>{" "}
            to confirm and log your final values.
          </p>
        </section>
      )}
    </div>
  );
}
