"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CycleAnimationCanvas } from "./CycleAnimationCanvas";
import { ANIMATION_SCENES, THEATER_COPY } from "./CycleAnimationData";
import {
  NARRATION_LANGUAGES,
  useVoiceNarration,
  type NarrationLanguage,
} from "./narration";

function estimateBeatDurationMs(
  text: string,
  language: NarrationLanguage
): number {
  const charsPerSecond = language === "en" ? 15.2 : 11.8;
  const rawMs = (text.trim().length / charsPerSecond) * 1000;
  return Math.max(3200, Math.min(9500, rawMs));
}

function findBeatIndexForProgress(
  beats: readonly { start: number; end: number }[],
  progress: number
): number {
  const idx = beats.findIndex((b) => progress >= b.start && progress <= b.end);
  return idx >= 0 ? idx : beats.length - 1;
}

export function CycleAnimationTheater() {
  const [started, setStarted] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0); // 0..1 inside active scene
  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const [ambientTime, setAmbientTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lastFrameRef = useRef<number | null>(null);
  const sceneIndexRef = useRef(0);
  const sceneProgressRef = useRef(0);
  const activeBeatIdxRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const audioDrivenRef = useRef(false);
  const pausedAudioRef = useRef(false);
  const audioGenRef = useRef(0);
  const sceneTransitionTimerRef = useRef<number | null>(null);
  const launchSceneNarrationRef = useRef<
    | ((
        targetSceneIndex: number,
        startBeatIndex: number,
        targetLang: NarrationLanguage
      ) => void)
    | null
  >(null);

  const narration = useVoiceNarration("en");
  const {
    stop: stopNarration,
    play: playNarration,
    pause: pauseNarration,
    resume: resumeNarration,
    isPaused: isNarrationPaused,
    syncLanguageSilently,
  } = narration;
  const lang = narration.selectedLanguage;
  const langRef = useRef<NarrationLanguage>(lang);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const copy = THEATER_COPY[lang];
  const scene = ANIMATION_SCENES[sceneIndex] ?? ANIMATION_SCENES[0];
  const beats = scene.beats[lang];

  const clearTransitionTimer = useCallback(() => {
    if (sceneTransitionTimerRef.current !== null) {
      window.clearTimeout(sceneTransitionTimerRef.current);
      sceneTransitionTimerRef.current = null;
    }
  }, []);

  const haltAudio = useCallback(() => {
    clearTransitionTimer();
    audioGenRef.current += 1;
    audioDrivenRef.current = false;
    pausedAudioRef.current = false;
    stopNarration();
  }, [clearTransitionTimer, stopNarration]);

  // Stop speech and pending scene transitions cleanly if the user leaves this page.
  useEffect(() => {
    return () => {
      if (sceneTransitionTimerRef.current !== null) {
        window.clearTimeout(sceneTransitionTimerRef.current);
      }
      audioGenRef.current += 1;
      stopNarration();
    };
  }, [stopNarration]);

  // Respect prefers-reduced-motion automatically.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Starts one continuous queued narration pass for all remaining beats in a scene.
  // While voice playback is active, onSegmentStart locks subtitles and onComplete
  // advances cleanly to the next scene so sentences are never clipped mid-word.
  const launchSceneNarration = useCallback(
    (
      targetSceneIndex: number,
      startBeatIndex: number,
      targetLang: NarrationLanguage
    ) => {
      haltAudio();

      if (isMutedRef.current) return;

      const targetScene = ANIMATION_SCENES[targetSceneIndex];
      if (!targetScene) return;

      const targetBeats = targetScene.beats[targetLang];
      const clampedStart = Math.max(
        0,
        Math.min(targetBeats.length - 1, startBeatIndex)
      );
      const remainingSegments = targetBeats
        .slice(clampedStart)
        .map((beat) => ({
          id: beat.id,
          label: beat.heading,
          text: beat.narration,
        }));

      if (remainingSegments.length === 0) return;

      const myGen = audioGenRef.current;
      audioDrivenRef.current = true;
      pausedAudioRef.current = false;

      playNarration(remainingSegments, targetLang, {
        onSegmentStart: (_segment, relativeIdx) => {
          if (myGen !== audioGenRef.current) return;
          const absoluteIdx = clampedStart + relativeIdx;
          const beatMeta = targetBeats[absoluteIdx];
          if (!beatMeta) return;

          activeBeatIdxRef.current = absoluteIdx;
          setActiveBeatIdx(absoluteIdx);

          // Keep animation progress aligned with the sentence now being spoken.
          if (sceneProgressRef.current < beatMeta.start) {
            sceneProgressRef.current = beatMeta.start;
            setSceneProgress(beatMeta.start);
          }
        },
        onComplete: () => {
          if (myGen !== audioGenRef.current) return;
          audioDrivenRef.current = false;
          pausedAudioRef.current = false;
          sceneProgressRef.current = 1;
          setSceneProgress(1);

          if (!isPlayingRef.current) return;

          const nextIdx = targetSceneIndex + 1;
          if (nextIdx < ANIMATION_SCENES.length) {
            // Brief natural visual breath between completed scenes before next scene begins.
            sceneTransitionTimerRef.current = window.setTimeout(() => {
              sceneTransitionTimerRef.current = null;
              if (myGen !== audioGenRef.current || !isPlayingRef.current) return;
              sceneIndexRef.current = nextIdx;
              sceneProgressRef.current = 0;
              activeBeatIdxRef.current = 0;
              setSceneIndex(nextIdx);
              setSceneProgress(0);
              setActiveBeatIdx(0);
              launchSceneNarrationRef.current?.(nextIdx, 0, langRef.current);
            }, 320);
          } else {
            isPlayingRef.current = false;
            setIsPlaying(false);
          }
        },
        onError: () => {
          if (myGen !== audioGenRef.current) return;
          // Fall back seamlessly to timer-driven playback so the lesson never stalls.
          audioDrivenRef.current = false;
          pausedAudioRef.current = false;
        },
      });
    },
    [haltAudio, playNarration]
  );

  useEffect(() => {
    launchSceneNarrationRef.current = launchSceneNarration;
  }, [launchSceneNarration]);

  const currentBeat = useMemo(() => {
    return beats[activeBeatIdx] ?? beats[0];
  }, [beats, activeBeatIdx]);

  // Continuous live ambient animation loop on opening screen + smooth synced playback loop.
  useEffect(() => {
    if (reducedMotion) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dtMs = Math.min(80, now - lastFrameRef.current);
      lastFrameRef.current = now;

      setAmbientTime((prev) => prev + dtMs / 1000);

      if (started && isPlaying) {
        const activeScene =
          ANIMATION_SCENES[sceneIndexRef.current] ?? ANIMATION_SCENES[0];
        const activeBeats = activeScene.beats[langRef.current];

        if (audioDrivenRef.current) {
          // Audio-driven mode: glide smoothly within the currently spoken beat and wait
          // gently at its boundary until the narrator naturally enters the next sentence.
          const beatIdx = Math.max(
            0,
            Math.min(activeBeats.length - 1, activeBeatIdxRef.current)
          );
          const beat = activeBeats[beatIdx];
          const span = Math.max(0.05, beat.end - beat.start);
          const estMs = estimateBeatDurationMs(beat.narration, langRef.current);
          const targetCeil = Math.max(beat.start, beat.end - 0.012);
          const next = Math.min(
            targetCeil,
            sceneProgressRef.current + (dtMs / estMs) * span
          );
          if (next > sceneProgressRef.current) {
            sceneProgressRef.current = next;
            setSceneProgress(next);
          }
        } else {
          // Timer-driven mode (muted or no voice pack available in browser).
          const next = sceneProgressRef.current + dtMs / activeScene.durationMs;
          if (next >= 1) {
            if (sceneIndexRef.current + 1 < ANIMATION_SCENES.length) {
              const nextIdx = sceneIndexRef.current + 1;
              sceneIndexRef.current = nextIdx;
              sceneProgressRef.current = 0;
              activeBeatIdxRef.current = 0;
              setSceneIndex(nextIdx);
              setSceneProgress(0);
              setActiveBeatIdx(0);
            } else {
              sceneProgressRef.current = 1;
              isPlayingRef.current = false;
              setSceneProgress(1);
              setIsPlaying(false);
            }
          } else {
            sceneProgressRef.current = next;
            setSceneProgress(next);
            const timerBeat = findBeatIndexForProgress(activeBeats, next);
            if (timerBeat !== activeBeatIdxRef.current) {
              activeBeatIdxRef.current = timerBeat;
              setActiveBeatIdx(timerBeat);
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [started, isPlaying, reducedMotion]);

  const handleStart = () => {
    clearTransitionTimer();
    sceneIndexRef.current = 0;
    sceneProgressRef.current = 0;
    activeBeatIdxRef.current = 0;
    isPlayingRef.current = true;
    setStarted(true);
    setSceneIndex(0);
    setSceneProgress(0);
    setActiveBeatIdx(0);
    setIsPlaying(true);
    launchSceneNarration(0, 0, langRef.current);
  };

  const handlePlayPause = () => {
    if (
      sceneProgressRef.current >= 1 &&
      sceneIndexRef.current >= ANIMATION_SCENES.length - 1
    ) {
      handleStart();
      return;
    }

    if (isPlayingRef.current) {
      // Real speech pause so Resume continues from the exact word.
      clearTransitionTimer();
      isPlayingRef.current = false;
      setIsPlaying(false);
      if (audioDrivenRef.current && !isMutedRef.current) {
        pauseNarration();
        pausedAudioRef.current = true;
      } else {
        haltAudio();
      }
      return;
    }

    isPlayingRef.current = true;
    setIsPlaying(true);

    if (isMutedRef.current) return;

    if (pausedAudioRef.current && isNarrationPaused()) {
      pausedAudioRef.current = false;
      audioDrivenRef.current = true;
      resumeNarration();
    } else {
      // Resume smoothly from the current beat forward (e.g. after scrubbing or unmuting).
      launchSceneNarration(
        sceneIndexRef.current,
        activeBeatIdxRef.current,
        langRef.current
      );
    }
  };

  const handleReplay = useCallback(() => {
    clearTransitionTimer();
    sceneProgressRef.current = 0;
    activeBeatIdxRef.current = 0;
    isPlayingRef.current = true;
    setStarted(true);
    setSceneProgress(0);
    setActiveBeatIdx(0);
    setIsPlaying(true);
    launchSceneNarration(sceneIndexRef.current, 0, langRef.current);
  }, [clearTransitionTimer, launchSceneNarration]);

  const handleJumpScene = (index: number) => {
    const clamped = Math.max(0, Math.min(ANIMATION_SCENES.length - 1, index));
    clearTransitionTimer();
    sceneIndexRef.current = clamped;
    sceneProgressRef.current = 0;
    activeBeatIdxRef.current = 0;
    isPlayingRef.current = true;
    setStarted(true);
    setSceneIndex(clamped);
    setSceneProgress(0);
    setActiveBeatIdx(0);
    setIsPlaying(true);
    launchSceneNarration(clamped, 0, langRef.current);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (nextMuted) {
      haltAudio();
    } else if (started && isPlayingRef.current) {
      launchSceneNarration(
        sceneIndexRef.current,
        activeBeatIdxRef.current,
        langRef.current
      );
    }
  };

  const handleLanguage = (nextLang: NarrationLanguage) => {
    if (nextLang === langRef.current) return;
    haltAudio();
    langRef.current = nextLang;
    syncLanguageSilently(nextLang);

    if (started && isPlayingRef.current && !isMutedRef.current) {
      launchSceneNarration(
        sceneIndexRef.current,
        activeBeatIdxRef.current,
        nextLang
      );
    }
  };

  const overallPct = Math.round(
    ((sceneIndex + sceneProgress) / ANIMATION_SCENES.length) * 100
  );

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-8">
      {/* Minimal Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/femtech"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#3D1833] shadow-xs transition-colors hover:bg-[#F7E0E4]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
          Back to FemTech
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Lesson language"
            className="inline-flex items-center gap-1 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] p-1 shadow-xs"
          >
            {NARRATION_LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                aria-pressed={lang === item.code}
                onClick={() => handleLanguage(item.code)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  lang === item.code
                    ? "bg-[#4A1D3D] text-white"
                    : "text-[#6E5960] hover:text-[#3D1833]"
                }`}
              >
                {item.nativeName}
              </button>
            ))}
          </div>

          <Link
            href="/femtech/myths"
            className="inline-flex min-h-9 items-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
          >
            Myth vs Fact
          </Link>
        </div>
      </div>

      {/* ONE Main Animated Learning Screen */}
      <section
        aria-label="Cycle & Hormone Animated Lesson"
        className="overflow-hidden rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] p-4 shadow-[0_20px_50px_-24px_rgba(61,24,51,0.2)] sm:p-6"
      >
        {/* Top Scene Progress Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {ANIMATION_SCENES.map((s, idx) => {
              const isCurrent = started && idx === sceneIndex;
              const isDone = started && idx < sceneIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleJumpScene(idx)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all ${
                    isCurrent
                      ? "border-[#4A1D3D] bg-[#4A1D3D] text-white shadow-xs"
                      : isDone
                        ? "border-[#E6C5CE] bg-[#F7E0E4] text-[#4A1D3D]"
                        : "border-[#EDE0DE] bg-[#FAF4F2] text-[#7A636C] hover:border-[#D7B9BE] hover:text-[#3D1833]"
                  }`}
                >
                  <span className="tabular-nums">{s.order}</span>
                  <span className="hidden sm:inline">{s.shortLabels[lang]}</span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-semibold tabular-nums text-[#8F3F5E]">
            {started ? `${overallPct}%` : copy.eyebrow}
          </span>
        </div>

        {/* Large Live Animated Medical Stage */}
        <div className="relative">
          <CycleAnimationCanvas
            sceneId={started ? scene.id : "intro"}
            progress={started ? sceneProgress : 0.72}
            ambientTime={ambientTime}
            language={lang}
            ariaLabel={
              started
                ? `${scene.titles[lang]} — ${currentBeat.heading}`
                : "Animated illustration of the female reproductive system"
            }
          />

          {/* Clean Start Learning Overlay (only before lesson starts) */}
          {!started && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[1.5rem] bg-gradient-to-t from-[#3D1833]/65 via-[#FAF4F2]/40 to-[#FAF4F2]/25 p-6 text-center backdrop-blur-[1px]">
              <div className="max-w-xl space-y-3 rounded-3xl border border-[#FFFDFC]/80 bg-[#FFFDFC]/90 px-6 py-5 shadow-[0_18px_40px_-18px_rgba(61,24,51,0.3)] backdrop-blur-sm sm:px-8 sm:py-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
                  {copy.eyebrow}
                </p>
                <h1 className="font-display text-2xl font-semibold leading-tight text-[#3D1833] sm:text-3xl">
                  {copy.heroTitle}
                </h1>
                <p className="text-xs leading-relaxed text-[#5E4752] sm:text-sm">
                  {copy.heroSubtitle}
                </p>
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#4A1D3D] px-8 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(61,24,51,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#36132C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] focus-visible:ring-offset-2"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  {copy.startButton}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Synchronized Subtitles + Scene Progress + Controls */}
        {started && (
          <div className="mt-4 space-y-3.5">
            {/* Synchronized Subtitles Bar */}
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-[#EDE0DE] bg-gradient-to-r from-[#FAF4F2] via-[#F9ECEC] to-[#F6E6E7] px-5 py-3.5"
            >
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8F3F5E]">
                Scene {scene.order} · {scene.titles[lang]} — {currentBeat.heading}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#3D1833] sm:text-[15px]">
                {currentBeat.subtitle}
              </p>
            </div>

            {/* Interactive Scene Scrubber */}
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(sceneProgress * 1000)}
                onChange={(event) => {
                  const next = Number(event.target.value) / 1000;
                  haltAudio();
                  isPlayingRef.current = false;
                  setIsPlaying(false);
                  sceneProgressRef.current = next;
                  setSceneProgress(next);
                  const beatIdx = findBeatIndexForProgress(beats, next);
                  activeBeatIdxRef.current = beatIdx;
                  setActiveBeatIdx(beatIdx);
                }}
                aria-label="Scene timeline scrubber"
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EFE0E3] accent-[#8F3F5E]"
              />
              <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-[#4A1D3D]">
                {Math.round(sceneProgress * 100)}%
              </span>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayPause}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#36132C]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.pause}
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      {sceneProgress > 0 && sceneProgress < 1
                        ? copy.resume
                        : copy.play}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-2 text-xs font-semibold text-[#3D1833] hover:bg-[#F7E0E4]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                  {copy.replay}
                </button>

                <button
                  type="button"
                  aria-pressed={isMuted}
                  onClick={handleToggleMute}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isMuted
                      ? "border-[#EDE0DE] bg-[#FAF4F2] text-[#7A636C]"
                      : "border-[#E6C5CE] bg-[#F7E0E4] text-[#4A1D3D]"
                  }`}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.unmute}
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                      {copy.mute}
                    </>
                  )}
                </button>

                {!isMuted && narration.availability[lang] !== "available" && (
                  <span className="text-[11px] font-medium text-[#8F3F5E]">
                    {narration.availability[lang] === "unsupported"
                      ? copy.browserUnsupportedNote
                      : copy.voiceUnavailableNote}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={sceneIndex === 0}
                  onClick={() => handleJumpScene(sceneIndex - 1)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-2 text-xs font-semibold text-[#3D1833] hover:bg-[#F7E0E4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  {copy.prev}
                </button>
                <button
                  type="button"
                  disabled={sceneIndex >= ANIMATION_SCENES.length - 1}
                  onClick={() => handleJumpScene(sceneIndex + 1)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full bg-[#8F3F5E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A1D3D] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copy.next}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Clean One-Line Medical & Audio Footnote */}
      <div className="flex flex-col gap-1.5 rounded-2xl border border-[#EDE0DE] bg-[#F5ECEA] px-4 py-3 text-[11px] leading-relaxed text-[#6E5960] sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
          <span>{copy.disclaimer}</span>
        </p>
        <p className="shrink-0 text-[#7A636C]">{copy.symbolicNote}</p>
      </div>
    </div>
  );
}
