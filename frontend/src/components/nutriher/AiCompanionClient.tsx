"use client";

import { useState } from "react";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import type { CompanionMode } from "@/lib/nutriher/ai-companion";

interface AiCompanionClientProps {
  lifeStage: string;
  cuisinePreference: string;
  grokConfigured: boolean;
  isPreview?: boolean;
}

interface ChatEntry {
  role: "user" | "assistant";
  mode: CompanionMode;
  text: string;
  provider?: string;
}

const MODES: { id: CompanionMode; label: string; placeholder: string }[] = [
  {
    id: "ask",
    label: "Ask AI",
    placeholder: "e.g., What iron-rich Indian snacks pair well with tea time?",
  },
  {
    id: "generate_plan",
    label: "Generate meal plan",
    placeholder: "e.g., Quick vegetarian workday plan under 20 mins per meal",
  },
  {
    id: "modify_meal",
    label: "Modify my meal",
    placeholder: "e.g., How can I make plain dosa & chutney higher in protein?",
  },
];

export function AiCompanionClient({
  lifeStage,
  cuisinePreference,
  grokConfigured,
  isPreview = false,
}: AiCompanionClientProps) {
  const [mode, setMode] = useState<CompanionMode>("ask");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatEntry[]>([]);

  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = prompt.trim();
    if (cleaned.length < 2) return;

    if (isPreview) {
      setError("Please log in to chat with your personalized AI Nutrition Companion.");
      return;
    }

    setLoading(true);
    setError(null);
    setHistory((prev) => [...prev, { role: "user", mode, text: cleaned }]);
    setPrompt("");

    try {
      const response = await fetch("/api/nutriher/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, prompt: cleaned }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Unable to get a response.");
        return;
      }
      setHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          mode,
          text: json.data.reply,
          provider:
            json.data.provider === "grok" ? "Live Grok AI" : "Built-in guide",
        },
      ]);
    } catch {
      setError("Network error while reaching the companion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft/75 via-surface to-lavender-soft/60 p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
          <Bot className="h-3.5 w-3.5" />
          Feature 5 · Personalized AI Nutrition Companion
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Ask, plan, or gently upgrade meals
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Tailored to your saved profile (<strong>{lifeStage}</strong> ·{" "}
          <strong>{cuisinePreference}</strong> cuisine) and recent logged
          history. Consent-checked before calling external AI.
        </p>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-line px-3 py-1 text-xs font-medium text-ink-muted">
          <Sparkles className="h-3.5 w-3.5 text-lavender-dark" />
          {grokConfigured
            ? "Connected to live Grok AI"
            : "Built-in fallback active — add XAI_API_KEY in frontend/.env.local for live Grok AI"}
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`min-h-[42px] rounded-full border px-4 text-sm font-semibold cursor-pointer ${
              mode === m.id
                ? "bg-berry text-white border-berry"
                : "bg-surface text-ink-muted border-line-strong hover:text-ink"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <section className="rounded-[2rem] border border-line bg-surface p-5 sm:p-7 shadow-card space-y-4">
        <div className="min-h-[180px] space-y-3">
          {history.length === 0 ? (
            <p className="text-sm text-ink-soft py-10 text-center">
              Pick a mode above and ask your first nutrition question!
            </p>
          ) : (
            history.map((entry, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap ${
                  entry.role === "user"
                    ? "bg-sage-soft/70 border border-sage-border text-ink ml-6 sm:ml-12"
                    : "bg-cream border border-line text-ink mr-6 sm:mr-12"
                }`}
              >
                {entry.provider && (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-berry-dark mb-1">
                    {entry.provider} · {entry.mode.replace("_", " ")}
                  </p>
                )}
                {entry.text}
              </div>
            ))
          )}
        </div>

        {error && (
          <p className="rounded-2xl border border-berry-border bg-berry-soft px-4 py-2.5 text-xs font-medium text-berry-dark">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-line">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={activeMode.placeholder}
            className="flex-1 min-h-[46px] rounded-full border border-line-strong bg-cream/40 px-5 text-base sm:text-sm focus:outline-none focus:border-berry"
          />
          <button
            type="submit"
            disabled={loading || prompt.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-berry text-white px-6 text-sm font-semibold hover:bg-berry-dark disabled:opacity-50 cursor-pointer shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
