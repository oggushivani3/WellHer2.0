"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowRight, Heart, Leaf, Lock, Sparkles } from "lucide-react";

const SLIDES = [
  {
    src: "/images/hero-breakfast.jpg",
    alt: "Fresh berry, banana, granola, and chia breakfast bowl on soft blush linen",
    tag: "NutriTech · Eat Smart",
    caption: "Wholesome meals & hydration",
  },
  {
    src: "/images/lifestyle-salad.jpg",
    alt: "Smiling young woman holding a fresh colorful avocado and chickpea salad bowl",
    tag: "Life-Stage Care · Every Chapter",
    caption: "Personalised for your goals",
  },
  {
    src: "/images/module-mental-lotus.jpg",
    alt: "Serene woman meditating in a soft pink wellness room surrounded by lotus artwork and mindfulness highlights",
    tag: "Mental Wellbeing · Feel Calm",
    caption: "Gentle emotional support",
  },
  {
    src: "/images/module-femtech.jpg",
    alt: "Blush pink roses, rose-hibiscus herbal tea, and a cream wellness journal",
    tag: "FemTech · Know Your Body",
    caption: "Reproductive health insights",
  },
];

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      setActiveIndex((prev) =>
        delta < 0
          ? (prev + 1) % SLIDES.length
          : (prev - 1 + SLIDES.length) % SLIDES.length
      );
    }
    touchStartX.current = null;
  };

  const current = SLIDES[activeIndex];

  return (
    <section
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[500px] sm:min-h-[580px] lg:min-h-[650px] overflow-hidden border-b border-line flex items-center"
    >
      {/* Animated cross-fading & softly zooming full-bleed background images */}
      {SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.src}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${
              isActive ? "opacity-100 z-0" : "opacity-0 z-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center sm:object-[60%_center] animate-ken-burns"
            />
          </div>
        );
      })}

      {/* Stronger blush scrim on phones so text stays effortlessly readable */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-b from-[#fff5fa]/90 via-[#fdf0f7]/84 to-[#fdf5f9]/92 sm:bg-gradient-to-r sm:from-[#fff5fa]/95 sm:via-[#fdf0f7]/82 sm:to-[#f7dff0]/35"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute inset-0 z-[1] bg-gradient-to-t from-[#fdf5f9]/85 via-transparent to-[#fdf5f9]/25"
      />

      {/* Ambient glow blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] -top-16 -left-16 h-60 w-60 sm:h-72 sm:w-72 rounded-full bg-berry-soft/65 blur-3xl animate-pulse-ring"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] bottom-8 right-12 h-48 w-48 sm:h-64 sm:w-64 rounded-full bg-lavender-soft/55 blur-3xl animate-float-slow"
      />

      {/* Foreground hero words floating cleanly on the theme */}
      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-12 pb-22 sm:py-20 sm:pb-24">
        <div className="max-w-2xl space-y-5 sm:space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface/90 backdrop-blur-md px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-berry-dark shadow-sm transition-all duration-500">
            <Sparkles className="h-3.5 w-3.5 text-berry shrink-0" />
            <span>{current.tag}</span>
          </div>

          <h1 className="font-display text-[2.1rem] sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.1] drop-shadow-[0_1px_12px_rgba(255,255,255,0.7)]">
            Eat smart.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-berry via-berry-dark to-lavender-dark animate-gradient-flow">
              Feel great.
            </span>
            <span className="block mt-1">Thrive every day.</span>
          </h1>

          <p className="text-[15px] sm:text-lg text-ink/85 max-w-xl leading-relaxed font-medium drop-shadow-[0_1px_8px_rgba(255,255,255,0.75)]">
            WellHer unites{" "}
            <strong className="font-semibold text-ink">NutriTech</strong>{" "}
            nutrition care,{" "}
            <strong className="font-semibold text-ink">FemTech</strong>{" "}
            reproductive health insights, and{" "}
            <strong className="font-semibold text-ink">Mental Wellbeing</strong>{" "}
            support inside one calm, personalised women&apos;s wellness platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1 sm:pt-2 animate-fade-up-delay-1">
            <Link
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-berry via-berry-dark to-berry px-7 py-3.5 text-sm font-semibold text-white shadow-soft animate-gradient-flow transition-transform duration-200 hover:-translate-y-0.5"
            >
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full border border-line-strong bg-surface/92 backdrop-blur-md px-7 py-3.5 text-sm font-semibold text-ink hover:bg-berry-soft hover:border-berry-border transition-all duration-200 shadow-xs"
            >
              Log in to WellHer
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] sm:text-xs font-medium text-ink-muted animate-fade-up-delay-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 backdrop-blur-sm px-3 py-1.5 border border-white/80">
              <Lock className="h-3.5 w-3.5 text-berry shrink-0" />
              Private &amp; encrypted
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 backdrop-blur-sm px-3 py-1.5 border border-white/80">
              <Heart className="h-3.5 w-3.5 text-berry shrink-0" />
              Every life stage
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 backdrop-blur-sm px-3 py-1.5 border border-white/80">
              <Leaf className="h-3.5 w-3.5 text-sage shrink-0" />
              Indian &amp; global foods
            </span>
          </div>
        </div>

        {/* Floating pastel 3D wellness card on desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center gap-3 absolute right-10 bottom-16 rounded-3xl bg-white/92 backdrop-blur-md border-2 border-white p-2.5 shadow-hover animate-float-delayed"
        >
          <div className="relative h-20 w-20 rounded-2xl overflow-hidden bg-[#e8f8f0] shrink-0">
            <Image
              src="/images/bloom-hero-bowl.jpg"
              alt=""
              fill
              sizes="80px"
              className="object-cover scale-[1.03]"
            />
          </div>
          <div className="pr-3 space-y-0.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#347d69]">
              Botanical Bloom
            </p>
            <p className="font-display text-sm font-bold text-[#56345f]">
              12 NutriHer tools
            </p>
            <p className="text-[11px] text-ink-muted">
              Calm, guided &amp; colourful
            </p>
          </div>
        </div>
      </div>

      {/* Bottom animated scene indicator dots + floating label */}
      <div className="absolute z-10 bottom-4 sm:bottom-5 inset-x-0 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Hero background scenes"
            className="inline-flex items-center gap-2 rounded-full bg-surface/85 backdrop-blur-md border border-line px-3.5 py-2 shadow-sm"
          >
            {SLIDES.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show scene: ${slide.caption}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2.5 rounded-full transition-all duration-500 cursor-pointer ${
                    active
                      ? "w-8 bg-gradient-to-r from-berry to-lavender-dark"
                      : "w-2.5 bg-line-strong hover:bg-berry/60"
                  }`}
                />
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-surface/88 backdrop-blur-md border border-berry-border px-3.5 py-1.5 text-[11px] sm:text-xs font-medium text-ink shadow-sm max-w-[200px] sm:max-w-none truncate animate-float-slow">
            <span className="h-2 w-2 rounded-full bg-berry shrink-0 animate-pulse" />
            <span className="truncate">{current.caption}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
