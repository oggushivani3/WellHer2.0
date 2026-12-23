"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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
    src: "/images/module-mental.jpg",
    alt: "Peaceful young woman in a blush knit sweater enjoying warm tea by a sunlit window",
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

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const current = SLIDES[activeIndex];

  return (
    <section className="relative w-full min-h-[560px] sm:min-h-[620px] lg:min-h-[660px] overflow-hidden border-b border-line flex items-center">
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
              className="object-cover object-center animate-ken-burns"
            />
          </div>
        );
      })}

      {/* Soft blush-pink & rosy-cream overlay so text floats crisply over the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-r from-[#fff5fa]/95 via-[#fdf0f7]/80 to-[#f7dff0]/35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-t from-[#fdf5f9]/85 via-transparent to-[#fdf5f9]/25"
      />

      {/* Subtle ambient drifting glow blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] -top-16 -left-16 h-72 w-72 rounded-full bg-berry-soft/65 blur-3xl animate-pulse-ring"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] bottom-8 right-12 h-64 w-64 rounded-full bg-lavender-soft/55 blur-3xl animate-float-slow"
      />

      {/* Foreground hero words sitting cleanly on top of the animated theme */}
      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface/85 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-berry-dark shadow-sm transition-all duration-500">
            <Sparkles className="h-3.5 w-3.5 text-berry" />
            <span>{current.tag}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.08] drop-shadow-[0_1px_12px_rgba(255,255,255,0.65)]">
            Eat smart.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-berry via-berry-dark to-lavender-dark animate-gradient-flow">
              Feel great.
            </span>
            <span className="block mt-1">Thrive every day.</span>
          </h1>

          <p className="text-base sm:text-lg text-ink/85 max-w-xl leading-relaxed font-medium drop-shadow-[0_1px_8px_rgba(255,255,255,0.7)]">
            WellHer unites{" "}
            <strong className="font-semibold text-ink">NutriTech</strong>{" "}
            nutrition care,{" "}
            <strong className="font-semibold text-ink">FemTech</strong>{" "}
            reproductive health insights, and{" "}
            <strong className="font-semibold text-ink">Mental Wellbeing</strong>{" "}
            support inside one calm, personalised women&apos;s wellness platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5 pt-2 animate-fade-up-delay-1">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-berry via-berry-dark to-berry px-7 py-3.5 text-sm font-semibold text-white shadow-soft animate-gradient-flow transition-transform duration-200 hover:-translate-y-0.5"
            >
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface/90 backdrop-blur-md px-7 py-3.5 text-sm font-semibold text-ink hover:bg-berry-soft hover:border-berry-border transition-all duration-200 shadow-xs"
            >
              Log in to WellHer
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-ink-muted animate-fade-up-delay-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/75 backdrop-blur-sm px-3 py-1 border border-white/70">
              <Lock className="h-3.5 w-3.5 text-berry" />
              Private &amp; encrypted
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/75 backdrop-blur-sm px-3 py-1 border border-white/70">
              <Heart className="h-3.5 w-3.5 text-berry" />
              Every life stage
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/75 backdrop-blur-sm px-3 py-1 border border-white/70">
              <Leaf className="h-3.5 w-3.5 text-sage" />
              Indian &amp; global foods
            </span>
          </div>
        </div>
      </div>

      {/* Bottom animated scene indicator dots + floating label */}
      <div className="absolute z-10 bottom-5 inset-x-0 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Hero background scenes"
            className="inline-flex items-center gap-2 rounded-full bg-surface/80 backdrop-blur-md border border-line px-3.5 py-2 shadow-sm"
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
                  className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                    active
                      ? "w-8 bg-gradient-to-r from-berry to-lavender-dark"
                      : "w-2 bg-line-strong hover:bg-berry/60"
                  }`}
                />
              );
            })}
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 rounded-full bg-surface/85 backdrop-blur-md border border-berry-border px-4 py-1.5 text-xs font-medium text-ink shadow-sm animate-float-slow">
            <span className="h-2 w-2 rounded-full bg-berry animate-pulse" />
            <span>{current.caption}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
