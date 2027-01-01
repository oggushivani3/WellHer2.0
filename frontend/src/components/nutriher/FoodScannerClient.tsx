"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  Square,
  SwitchCamera,
  Upload,
} from "lucide-react";
import type { MealType } from "@/types/nutrition";
import type { FoodScanResponse } from "@/lib/nutriher/ai-food-scanner";

interface FoodScannerClientProps {
  isPreview?: boolean;
  grokConfigured: boolean;
}

type ScannerMode = "upload" | "camera";

export function FoodScannerClient({
  isPreview = false,
  grokConfigured,
}: FoodScannerClientProps) {
  const [mode, setMode] = useState<ScannerMode>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<FoodScanResponse | null>(null);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [loggingIdx, setLoggingIdx] = useState<number | null>(null);
  const [loggedIdxs, setLoggedIdxs] = useState<Record<number, boolean>>({});
  const [logMessage, setLogMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Live camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);

  const revokePreviewUrl = useCallback(() => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      revokePreviewUrl();
    };
  }, [stopCamera, revokePreviewUrl]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {
        // Autoplay may already be active
      });
    }
  }, [cameraActive]);

  const startCamera = useCallback(
    async (preferredFacing: "environment" | "user" = facingMode) => {
      setError(null);
      setResult(null);
      setLogMessage(null);
      setLoggedIdxs({});

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setError(
          "Live camera isn't supported in this browser. Try Upload photo instead."
        );
        return;
      }

      stopCamera();
      setCameraStarting(true);

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: preferredFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          // Graceful fallback for desktop webcams that reject facingMode hints
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        setCameraActive(true);
      } catch (err) {
        const errName = err instanceof Error ? err.name : "";
        if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
          setError(
            "Camera permission was denied. Allow camera access in your browser bar or use Upload photo."
          );
        } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
          setError("No camera detected on this device. Use Upload photo instead.");
        } else {
          setError(
            "Could not start the live camera. Make sure no other app is using it, or use Upload photo."
          );
        }
      } finally {
        setCameraStarting(false);
      }
    },
    [facingMode, stopCamera]
  );

  const handleSwitchMode = (nextMode: ScannerMode) => {
    setError(null);
    setMode(nextMode);
    if (nextMode === "upload") {
      stopCamera();
    } else if (!cameraActive && !previewUrl) {
      void startCamera(facingMode);
    }
  };

  const handleFlipCamera = () => {
    const nextFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextFacing);
    void startCamera(nextFacing);
  };

  const analyzeImageFile = async (imageFile: File) => {
    if (isPreview) {
      setError(
        "Please log in (and enable AI consent in Profile & Privacy) to run photo analysis."
      );
      return;
    }

    setScanning(true);
    setError(null);
    setResult(null);
    setLogMessage(null);
    setLoggedIdxs({});
    try {
      const formData = new FormData();
      formData.append("image", imageFile);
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

  const handleCapturePlate = (analyzeImmediately = false) => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Camera frame isn't ready yet — please wait a second and try again.");
      return;
    }

    const maxWidth = 1280;
    const scale = Math.min(1, maxWidth / video.videoWidth);
    const width = Math.round(video.videoWidth * scale);
    const height = Math.round(video.videoHeight * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Unable to capture image from camera.");
      return;
    }

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Could not capture frame from camera.");
          return;
        }
        const captured = new File([blob], `live-plate-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        revokePreviewUrl();
        const url = URL.createObjectURL(captured);
        previewObjectUrlRef.current = url;
        setFile(captured);
        setPreviewUrl(url);
        stopCamera();
        setError(null);
        setResult(null);

        if (analyzeImmediately) {
          void analyzeImageFile(captured);
        }
      },
      "image/jpeg",
      0.88
    );
  };

  const handleConfirmLog = async (
    idx: number,
    item: FoodScanResponse["items"][number]
  ) => {
    setLoggingIdx(idx);
    setError(null);
    setLogMessage(null);
    try {
      const response = await fetch("/api/nutritech/diary/quick-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mealType,
          title: item.name.slice(0, 100),
          servingLabel: (item.portion || "1 scanned serving").slice(0, 58),
          calories: Math.max(0, Math.round(item.calories)),
          proteinG: Math.max(0, item.proteinG),
          carbsG: Math.max(0, item.carbsG),
          fatG: Math.max(0, item.fatG),
          fiberG: Math.max(0, item.fiberG),
          notes: "Confirmed from AI Food Scanner",
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not log this scanned item.");
        return;
      }
      setLoggedIdxs((prev) => ({ ...prev, [idx]: true }));
      setLogMessage(`Logged "${item.name}" to your ${mealType} Food Diary!`);
    } catch {
      setError("Network error while logging scanned food.");
    } finally {
      setLoggingIdx(null);
    }
  };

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
    revokePreviewUrl();
    const url = URL.createObjectURL(picked);
    previewObjectUrlRef.current = url;
    setPreviewUrl(url);
  };

  const handleScan = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) return;
    await analyzeImageFile(file);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-lavender-border bg-gradient-to-br from-lavender-soft/80 via-surface to-berry-soft/40 p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark">
          <Camera className="h-3.5 w-3.5" />
          AI Food Scanner
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Scan your plate live or upload a photo
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Point your camera directly at your meal for a live plate scan, or
          upload a clear photo (JPEG, PNG, or WebP, max 4 MB). Images are
          processed in memory only—never published publicly—and estimates
          always require your confirmation before logging.
        </p>
        <p className="inline-flex items-center gap-2 rounded-full bg-surface border border-line px-3.5 py-1 text-xs font-medium text-ink-muted">
          <Info className="h-3.5 w-3.5 text-berry" />
          {grokConfigured
            ? "AI photo & live camera estimation ready"
            : "Photo estimation is temporarily unavailable — use the Food Diary to log meals manually"}
        </p>
      </section>

      <form
        onSubmit={handleScan}
        className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-5"
      >
        {/* Mode Switcher: Upload photo | Live camera scan */}
        <div
          role="tablist"
          aria-label="Food scan mode"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-cream/70 p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "upload"}
            onClick={() => handleSwitchMode("upload")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              mode === "upload"
                ? "bg-berry text-white shadow-xs"
                : "text-ink-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload photo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "camera"}
            onClick={() => handleSwitchMode("camera")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              mode === "camera"
                ? "bg-sage text-white shadow-xs"
                : "text-ink-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <Camera className="h-4 w-4" />
            Live camera scan
          </button>
        </div>

        {mode === "upload" ? (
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
        ) : (
          <div className="rounded-3xl border border-sage-border/80 bg-gradient-to-b from-sage-soft/40 to-cream/50 p-4 sm:p-5 space-y-4">
            {cameraActive ? (
              <div className="relative overflow-hidden rounded-2xl border border-sage-border bg-black/90 aspect-[4/3] sm:aspect-video flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                {/* Soft circular plate framing overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="h-[68%] aspect-square rounded-full border-2 border-dashed border-white/80 shadow-[0_0_0_9999px_rgba(24,20,28,0.22)]" />
                </div>
                <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-xs px-3 py-1 text-[11px] font-semibold text-white">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Center your plate inside the circle
                </span>
              </div>
            ) : previewUrl ? (
              <div className="relative overflow-hidden rounded-2xl border border-line bg-cream/70 p-3 flex flex-col items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Captured plate preview"
                  className="max-h-72 rounded-xl object-contain"
                />
                <p className="text-xs font-medium text-sage-dark">
                  Plate captured — ready to analyze!
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-sage-border bg-surface/80 p-8 sm:p-10 text-center space-y-3">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft border border-sage-border text-sage-dark">
                  {cameraStarting ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <Camera className="h-6 w-6" />
                  )}
                </span>
                <p className="text-sm font-semibold text-ink">
                  {cameraStarting
                    ? "Starting your camera..."
                    : "Ready to scan your plate live"}
                </p>
                <p className="text-xs text-ink-muted max-w-sm mx-auto">
                  Your camera feed stays strictly on your device until you tap
                  Capture. On phones, the rear camera opens automatically.
                </p>
                <button
                  type="button"
                  disabled={cameraStarting}
                  onClick={() => void startCamera(facingMode)}
                  className="inline-flex items-center gap-2 min-h-[42px] rounded-full bg-sage text-white px-5 text-xs sm:text-sm font-semibold hover:bg-sage-dark disabled:opacity-60 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Open live camera
                </button>
              </div>
            )}

            {/* Live camera controls */}
            {cameraActive && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled={scanning}
                  onClick={() => handleCapturePlate(true)}
                  className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-sage text-white px-5 text-sm font-semibold hover:bg-sage-dark shadow-xs cursor-pointer disabled:opacity-60"
                >
                  <Camera className="h-4 w-4" />
                  Capture &amp; scan plate
                </button>
                <button
                  type="button"
                  onClick={() => handleCapturePlate(false)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border border-sage-border bg-surface text-sage-dark px-4 text-xs sm:text-sm font-semibold hover:bg-sage-soft cursor-pointer"
                >
                  Capture only
                </button>
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border border-line-strong bg-surface text-ink-muted px-3.5 text-xs font-semibold hover:bg-cream cursor-pointer"
                  aria-label="Switch front or back camera"
                >
                  <SwitchCamera className="h-4 w-4" />
                  Flip
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border border-berry-border bg-berry-soft text-berry-dark px-3.5 text-xs font-semibold hover:bg-berry hover:text-white transition-colors cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </button>
              </div>
            )}

            {!cameraActive && previewUrl && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void startCamera(facingMode)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border border-sage-border bg-surface text-sage-dark px-4 text-xs font-semibold hover:bg-sage-soft cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retake photo
                </button>
              </div>
            )}
          </div>
        )}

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
              {result.provider === "grok" ? "AI Estimate" : "Service notice"}
            </span>
          </div>

          <p className="text-sm text-ink-muted">{result.confidenceNote}</p>

          {result.items.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-ink">Log as:</span>
                {(["breakfast", "lunch", "snack", "dinner"] as MealType[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMealType(m)}
                      className={`min-h-[32px] rounded-full border px-3 font-semibold capitalize cursor-pointer ${
                        mealType === m
                          ? "bg-sage text-white border-sage"
                          : "bg-surface border-line text-ink-muted"
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>

              {logMessage && (
                <p className="rounded-2xl border border-sage-border bg-sage-soft px-4 py-2.5 text-xs font-medium text-sage-dark">
                  {logMessage}
                </p>
              )}

              {result.items.map((item, idx) => {
                const isLogging = loggingIdx === idx;
                const isLogged = Boolean(loggedIdxs[idx]);
                return (
                  <div
                    key={`${item.name}-${idx}`}
                    className="rounded-2xl border border-line bg-cream/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-ink">{item.name}</p>
                      <p className="text-xs text-ink-muted">
                        {item.portion} · P {item.proteinG}g · C {item.carbsG}g · F{" "}
                        {item.fatG}g · Fiber {item.fiberG}g
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-sage-dark">
                        ~{item.calories} kcal
                      </span>
                      <button
                        type="button"
                        disabled={isLogging}
                        onClick={() => void handleConfirmLog(idx, item)}
                        className={`inline-flex items-center gap-1.5 min-h-[34px] rounded-full px-3.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          isLogged
                            ? "bg-sage-soft text-sage-dark border border-sage-border"
                            : "bg-sage text-white hover:bg-sage-dark"
                        }`}
                      >
                        {isLogged ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Logged
                          </>
                        ) : isLogging ? (
                          "Saving..."
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            Confirm &amp; Log
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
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
