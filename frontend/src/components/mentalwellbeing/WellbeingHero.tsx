"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Sparkles } from "lucide-react";

interface WellbeingHeroProps {
  userName?: string;
}

export function WellbeingHero({ userName }: WellbeingHeroProps) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-reveal]", {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, node);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      aria-labelledby="mw-hero-heading"
      className="relative overflow-hidden rounded-[2rem] border border-[#F2D7E4] bg-gradient-to-r from-[#FCEAF2] via-[#FDF2F7] to-[#F5EBF9] shadow-[0_14px_34px_-20px_rgba(75,42,82,0.22)]"
    >
      {/* Subtle soft ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/4 h-56 w-56 rounded-full bg-white/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-1/4 h-48 w-48 rounded-full bg-[#E8D4F1]/55 blur-3xl"
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-6 py-8 sm:px-9 sm:py-10">
        {/* Left copy */}
        <div className="lg:col-span-7 space-y-3.5">
          <div
            data-hero-reveal
            className="inline-flex items-center gap-2 rounded-full border border-[#ECCBD9] bg-white/80 px-3.5 py-1 text-xs font-medium text-[#7C4C6A]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C16F95]" aria-hidden="true" />
            {userName
              ? `Welcome back, ${userName}`
              : "Personalised Mental Wellness Space"}
          </div>

          <h1
            id="mw-hero-heading"
            data-hero-reveal
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#3E2245] leading-[1.12]"
          >
            Mental Wellbeing
          </h1>

          <p
            data-hero-reveal
            className="font-display text-lg sm:text-xl font-medium text-[#5A3463]"
          >
            A calm mind. A happy you.
          </p>

          <p
            data-hero-reveal
            className="max-w-lg text-sm sm:text-[15px] text-[#6E5673] leading-relaxed"
          >
            Track your mood, reduce stress and take care of your mental
            wellbeing through gentle daily check-ins, mindful practices, and
            rest reflections.
          </p>

          <div
            data-hero-reveal
            className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium text-[#6C4A76]"
          >
            <span className="rounded-full bg-white/75 border border-[#EAD4E2] px-3 py-1">
              Breathe
            </span>
            <span className="text-[#C79AB8]" aria-hidden="true">
              &middot;
            </span>
            <span className="rounded-full bg-white/75 border border-[#EAD4E2] px-3 py-1">
              Balance
            </span>
            <span className="text-[#C79AB8]" aria-hidden="true">
              &middot;
            </span>
            <span className="rounded-full bg-white/75 border border-[#EAD4E2] px-3 py-1">
              Rest
            </span>
          </div>
        </div>

        {/* Right meditation illustration */}
        <div
          data-hero-reveal
          className="lg:col-span-5 flex items-center justify-center lg:justify-end"
        >
          <div className="relative w-full max-w-[340px] aspect-[4/3] rounded-[1.75rem] overflow-hidden border border-white/80 bg-[#FCECF2] shadow-[0_12px_28px_-18px_rgba(75,42,82,0.28)]">
            <Image
              src="/mentalwellbeing/hero-meditation.jpg"
              alt="Serene woman meditating calmly surrounded by soft botanical leaves"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 340px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
