"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Clock,
  Leaf,
  Loader2,
  Recycle,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  UtensilsCrossed,
} from "lucide-react";
import { BotanicalBranchAccent } from "@/components/common/BotanicalIllustrations";
import type { WasteReductionResult } from "@/lib/nutriher/food-waste-reduction";

interface WasteReductionClientProps {
  isPreview?: boolean;
  grokConfigured: boolean;
}

const EXPIRING_QUICK_CHIPS = [
  "spinach",
  "ripe banana",
  "soft tomato",
  "coriander",
  "curd",
  "leftover rice",
  "day-old roti",
  "bell pepper",
  "cooked dal",
  "bread slices",
] as const;

const ON_HAND_QUICK_CHIPS = [
  "oats",
  "moong dal",
  "leftover rice",
  "onion",
  "garlic",
  "eggs",
  "roasted chana",
  "milk",
  "lemon",
  "besan",
] as const;

const RESCUE_SHOWCASE = [
  {
    title: "Wilting Spinach + Dal",
    idea: "Palak Dal Tadka or Spinach Roti",
    time: "20 min",
    image: "/images/indian-food-palak-dal-editorial.jpg",
    expiring: "spinach, soft tomato",
    onHand: "dal, garlic, leftover rice",
    tip: "Wilted greens blend seamlessly into hot dal or dough.",
  },
  {
    title: "Spotted Ripe Banana",
    idea: "Warm Banana Oats Bowl",
    time: "10 min",
    image: "/images/meal-oats-banana.jpg",
    expiring: "ripe banana, milk",
    onHand: "oats, almonds",
    tip: "Natural sweetness cuts the need for added sugar.",
  },
  {
    title: "Leftover Rice & Dal",
    idea: "Cozy One-Pot Veg Khichdi",
    time: "15 min",
    image: "/images/indian-food-khichdi.jpg",
    expiring: "leftover rice, soft tomato",
    onHand: "moong dal, onion, coriander",
    tip: "Simmer gently with extra water and a spoon of ghee.",
  },
  {
    title: "Day-Old Poha or Veggies",
    idea: "Spiced Kanda Poha Toss",
    time: "12 min",
    image: "/images/indian-food-poha-editorial.jpg",
    expiring: "coriander, bell pepper",
    onHand: "poha, onion, lemon, roasted chana",
    tip: "A squeeze of fresh lemon brightens flavours and iron uptake.",
  },
] as const;

const STORAGE_GUIDE = [
  {
    icon: Leaf,
    title: "Keep greens crisp longer",
    body: "Wrap washed, dry spinach or coriander in a clean cotton cloth or paper towel inside an airtight box.",
    tone: "bg-sage-soft/75 border-sage-border text-sage-dark",
  },
  {
    icon: ThermometerSnowflake,
    title: "First-in, first-out shelf",
    body: "Place ripe tomatoes, bananas, curd, and leftover dal at eye level in the fridge so they get used before new groceries.",
    tone: "bg-lavender-soft/70 border-lavender-border text-lavender-dark",
  },
  {
    icon: ShieldCheck,
    title: "Food safety always first",
    body: "Soft or spotted produce is great for cooked dishes—but always discard anything with mold, sour odour, or slimy texture.",
    tone: "bg-peach-soft/70 border-peach-border text-peach-dark",
  },
] as const;

function pickRecipeImage(title: string, steps: string): string {
  const text = `${title} ${steps}`.toLowerCase();
  if (/palak|spinach|green|sag/.test(text)) {
    return "/images/indian-food-palak-dal-editorial.jpg";
  }
  if (/banana|oat|smoothie|porridge|pancake/.test(text)) {
    return "/images/meal-oats-banana.jpg";
  }
  if (/khichdi|rice|dal|lentil|pulao/.test(text)) {
    return "/images/indian-food-khichdi.jpg";
  }
  if (/poha|idli|dosa|chilla|upma/.test(text)) {
    return "/images/indian-food-poha-editorial.jpg";
  }
  if (/roti|bhakri|paratha|wrap/.test(text)) {
    return "/images/indian-food-jowar-bhakri.jpg";
  }
  if (/chana|chickpea|sprout|chaat/.test(text)) {
    return "/images/meal-roasted-chana-fruit.jpg";
  }
  return "/images/lifestyle-salad.jpg";
}

function toggleChipValue(current: string, chip: string): string {
  const parts = current
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const exists = parts.some((p) => p.toLowerCase() === chip.toLowerCase());
  const next = exists
    ? parts.filter((p) => p.toLowerCase() !== chip.toLowerCase())
    : [...parts, chip];
  return next.join(", ");
}

export function WasteReductionClient({
  isPreview = false,
  grokConfigured,
}: WasteReductionClientProps) {
  const [expiringInput, setExpiringInput] = useState("spinach, ripe banana");
  const [onHandInput, setOnHandInput] = useState("oats, dal, leftover rice");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WasteReductionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeExpiring = expiringInput
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const activeOnHand = onHandInput
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isPreview) {
      setError("Log in to run the zero-waste recipe generator API.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/nutriher/waste-reduction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expiringSoon: expiringInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          ingredients: onHandInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not generate ideas.");
        return;
      }
      setResult(json.data);
    } catch {
      setError("Network error while generating recipes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Botanical Visual Hero Banner */}
      <section className="relative overflow-hidden rounded-[2rem] border border-sage-border/80 bg-gradient-to-br from-sage-soft/85 via-surface to-peach-soft/45 p-6 sm:p-8 shadow-soft">
        <BotanicalBranchAccent className="pointer-events-none absolute -top-3 -right-3 w-28 h-28 opacity-75 animate-botanical-sway hidden sm:block" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/95 border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
              <Recycle className="h-3.5 w-3.5" />
              Food Waste Reduction AI
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
              Turn expiring staples into cozy meals
            </h1>
            <p className="text-sm text-ink-muted max-w-xl leading-relaxed">
              List items nearing expiry and staples already in your kitchen.{" "}
              {grokConfigured
                ? "Smart recipe ideas with gentle food-safety reminders and storage tips."
                : "Built-in kitchen recipe matching with gentle food-safety reminders and storage tips."}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-sage-border px-3 py-1 text-sage-dark">
                <Sparkles className="h-3 w-3" />
                Save ingredients &amp; budget
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-peach-border px-3 py-1 text-peach-dark">
                <UtensilsCrossed className="h-3 w-3" />
                10–20 min home ideas
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[290px] aspect-[4/3] rounded-[1.75rem] overflow-hidden border-2 border-white shadow-hover bg-cream">
              <Image
                src="/images/bloom-clay-plate.jpg"
                alt="Fresh colorful home-cooked vegetables, grains, and leafy greens arranged on a gentle pastel plate"
                fill
                sizes="(max-width: 1024px) 90vw, 290px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Generator Form with Quick-Pick Chips */}
      <form
        onSubmit={handleGenerate}
        className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-5"
      >
        <div className="space-y-2.5">
          <label className="block space-y-1.5 text-xs font-semibold text-ink">
            Ingredients nearing expiry (comma separated)
            <input
              type="text"
              value={expiringInput}
              onChange={(e) => setExpiringInput(e.target.value)}
              placeholder="e.g., spinach, ripe banana, soft tomato"
              className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/40 px-4 text-base sm:text-sm font-normal focus:outline-none focus:border-sage"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {EXPIRING_QUICK_CHIPS.map((chip) => {
              const selected = activeExpiring.includes(chip.toLowerCase());
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() =>
                    setExpiringInput((prev) => toggleChipValue(prev, chip))
                  }
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-peach-soft border-peach-border text-peach-dark font-semibold"
                      : "bg-cream/60 border-line text-ink-muted hover:bg-peach-soft/40"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <label className="block space-y-1.5 text-xs font-semibold text-ink">
            Other ingredients already at home (comma separated)
            <input
              type="text"
              value={onHandInput}
              onChange={(e) => setOnHandInput(e.target.value)}
              placeholder="e.g., dal, oats, curd, leftover rice, roti"
              className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/40 px-4 text-base sm:text-sm font-normal focus:outline-none focus:border-sage"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ON_HAND_QUICK_CHIPS.map((chip) => {
              const selected = activeOnHand.includes(chip.toLowerCase());
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() =>
                    setOnHandInput((prev) => toggleChipValue(prev, chip))
                  }
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-sage-soft border-sage-border text-sage-dark font-semibold"
                      : "bg-cream/60 border-line text-ink-muted hover:bg-sage-soft/40"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-sage text-white px-7 text-sm font-semibold hover:bg-sage-dark disabled:opacity-60 cursor-pointer shadow-xs transition-all hover:-translate-y-0.5"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Recycle className="h-4 w-4" />
          )}
          {loading ? "Generating..." : "Suggest zero-waste recipes"}
        </button>

        {error && (
          <p className="rounded-2xl border border-berry-border bg-berry-soft px-4 py-3 text-xs font-medium text-berry-dark">
            {error}
          </p>
        )}
      </form>

      {/* Generated AI / Matched Recipe Cards (with matching food photos) */}
      {result && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Suggested zero-waste recipes
            </h2>
            <p className="text-xs text-ink-muted">{result.aiNote}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.recipes.map((r) => (
              <article
                key={r.title}
                className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card flex flex-col"
              >
                <div className="relative h-44 w-full bg-cream">
                  <Image
                    src={pickRecipeImage(r.title, r.steps)}
                    alt={r.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 border border-sage-border px-2.5 py-1 text-[11px] font-semibold text-sage-dark shadow-xs">
                    <Clock className="h-3 w-3" />
                    {r.timeMinutes}m
                  </span>
                </div>
                <div className="p-5 space-y-2.5 flex-1 flex flex-col">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {r.title}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed flex-1">
                    {r.steps}
                  </p>
                  <p className="text-xs text-berry-dark bg-berry-soft/60 border border-berry-border rounded-2xl px-3 py-2">
                    <strong>Storage tip:</strong> {r.storageTip}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Visual Quick Rescue Inspiration Gallery */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark">
            Popular kitchen rescues
          </p>
          <h2 className="font-display text-2xl font-semibold text-ink">
            Tap a combo to load into the generator
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {RESCUE_SHOWCASE.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => {
                setExpiringInput(card.expiring);
                setOnHandInput(card.onHand);
                setError(null);
              }}
              className="group text-left overflow-hidden rounded-3xl border border-line bg-surface shadow-card hover:shadow-hover hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
            >
              <div className="relative h-36 w-full overflow-hidden bg-cream">
                <Image
                  src={card.image}
                  alt={card.idea}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-sage-dark shadow-xs">
                  <Clock className="h-3 w-3" />
                  {card.time}
                </span>
              </div>
              <div className="p-4 space-y-1.5 flex-1">
                <p className="text-[11px] font-semibold text-berry-dark">
                  {card.title}
                </p>
                <h3 className="font-display text-base font-semibold text-ink leading-snug">
                  {card.idea}
                </h3>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  {card.tip}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Storage & Food Safety Tips Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STORAGE_GUIDE.map((tip) => {
          const Icon = tip.icon;
          return (
            <div
              key={tip.title}
              className={`rounded-3xl border p-5 space-y-2 ${tip.tone}`}
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/90 shadow-xs">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-base font-semibold text-ink">
                {tip.title}
              </h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                {tip.body}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
