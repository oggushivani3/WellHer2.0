import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Info, SearchCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
} from "@/lib/nutritech/summary";
import { detectNutrientGaps } from "@/lib/nutriher/nutrient-gap-detective";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";

export const metadata: Metadata = {
  title: "Nutrient Gap Detective | NutriHer",
};

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;
  const isPreview = !userId;

  let bundle = getPreviewTrackerBundle();
  if (userId) {
    await connectToDatabase();
    bundle = await getDailyTrackerBundle(userId);
  }

  const gaps = detectNutrientGaps(bundle.summary, bundle.targets);

  return (
    <NutriHerShell isPreview={isPreview}>
      <div className="space-y-6">
        <section className="rounded-[2rem] border border-sky-border bg-gradient-to-br from-sky-soft/75 via-surface to-sage-soft/45 p-6 sm:p-8 shadow-soft space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sky-border px-3 py-1 text-xs font-semibold text-sky">
            <SearchCheck className="h-3.5 w-3.5" />
            Feature 3 · Nutrient Gap Detective
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            Spot gentle room to add nourishment
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
            Compares your real logged entries for{" "}
            <strong>{bundle.date}</strong> against your daily guides. Never
            diagnoses medical nutrient deficiencies.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gaps.map((item) => (
            <article
              key={item.nutrient}
              className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    {item.nutrient}
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {item.current} / {item.target} {item.unit}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.status === "on_track"
                      ? "bg-sage-soft text-sage-dark border-sage-border"
                      : item.status === "room_to_add"
                      ? "bg-peach-soft text-peach-dark border-peach-border"
                      : "bg-cream-soft text-ink-soft border-line"
                  }`}
                >
                  {item.status === "on_track" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Info className="h-3 w-3" />
                  )}
                  {item.status === "on_track"
                    ? "On track"
                    : item.status === "room_to_add"
                    ? "Room to add"
                    : "No logs yet"}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-cream-soft overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    item.status === "on_track" ? "bg-sage" : "bg-peach"
                  }`}
                  style={{ width: `${Math.min(100, item.percentOfGuide)}%` }}
                />
              </div>

              <p className="text-xs text-ink-muted leading-relaxed">{item.message}</p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.foodIdeas.map((food) => (
                  <span
                    key={food}
                    className="rounded-full bg-sage-soft/60 border border-sage-border/70 px-2.5 py-1 text-[11px] font-medium text-sage-dark"
                  >
                    {food}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <Link
          href="/nutritech/diary"
          className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-sage text-white px-6 text-sm font-semibold hover:bg-sage-dark transition-colors"
        >
          Log a meal in Food Diary
        </Link>
      </div>
    </NutriHerShell>
  );
}

export default function NutrientGapDetectivePage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
