"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Loader2,
  Lock,
  MessageSquareHeart,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { AssistantMessage } from "@/types/mentalWellbeing";

interface WellbeingAssistantProps {
  aiAssistantConsent: boolean;
  dbConfigured: boolean;
}

const STARTER_PROMPTS = [
  "I feel stretched thin today — suggest a calm 5-minute reset.",
  "Help me build a gentle evening wind-down before sleep.",
  "Which breathing or beginner yoga option from Mindful Moments fits low energy?",
] as const;

export function WellbeingAssistant({
  aiAssistantConsent,
  dbConfigured,
}: WellbeingAssistantProps) {
  const msgCounterRef = useRef(0);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello, I'm WellHer's supportive wellbeing companion. I can share gentle self-care ideas, breathing prompts, and calming routine suggestions. I do not diagnose or replace professional care.",
      createdAt: "",
    },
  ]);
  const [input, setInput] = useState("");
  const [includeRecentContext, setIncludeRecentContext] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setNotice(null);

    msgCounterRef.current += 1;
    const userMsg: AssistantMessage = {
      id: `user-${msgCounterRef.current}`,
      role: "user",
      content: trimmed,
      createdAt: "",
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const response = await fetch("/api/mentalwellbeing/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          includeRecentContext,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: {
          reply: string;
          safetyTriggered?: boolean;
          notice?: string;
        };
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setError(payload.message ?? "Unable to get a response right now.");
        return;
      }

      if (payload.data.notice) {
        setNotice(payload.data.notice);
      }

      msgCounterRef.current += 1;
      const assistantMsg: AssistantMessage = {
        id: `assistant-${msgCounterRef.current}`,
        role: "assistant",
        content: payload.data.reply,
        safetyTriggered: Boolean(payload.data.safetyTriggered),
        createdAt: "",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError("Network error while reaching the assistant.");
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ECCBD9] bg-white/90 px-3 py-1 text-xs font-medium text-[#7C4C6A]">
            <MessageSquareHeart
              className="h-3.5 w-3.5 text-[#C26791]"
              aria-hidden="true"
            />
            AI Wellbeing Assistant &middot; Supportive Self-Care
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Calm Self-Care Companion
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Ask for gentle relaxation, breathing, or rest routine ideas.
            Messages are not stored in the database to protect your privacy.
          </p>
        </div>

        <Link
          href="/mentalwellbeing"
          className="self-start sm:self-auto rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
        >
          Back to Hub
        </Link>
      </div>

      {/* Consent Notice */}
      <div className="rounded-3xl border border-[#E7D3EE] bg-gradient-to-r from-[#FBF5FE] to-[#FDF1F7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 shrink-0 rounded-2xl bg-white border border-[#E5D0EC] flex items-center justify-center text-[#945AA8]">
            <Lock className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="space-y-1 text-xs text-[#5E4266]">
            <p className="font-semibold text-[#3E2245]">
              Privacy &amp; Consent Control
            </p>
            <p className="leading-relaxed">
              {aiAssistantConsent
                ? "AI Assistant Consent is enabled on your WellHer profile. Journal entries and private check-in notes are never sent."
                : "AI Assistant Consent is currently disabled on your WellHer profile. Enable it before sending messages."}
            </p>
          </div>
        </div>

        <Link
          href="/complete-profile"
          className="shrink-0 self-start sm:self-center rounded-full border border-[#D9BFE2] bg-white px-4 py-2 text-xs font-semibold text-[#643A78] hover:bg-[#F7ECF9]"
        >
          Manage Consent
        </Link>
      </div>

      {!dbConfigured && (
        <div
          role="status"
          className="rounded-2xl border border-[#EFE0CC] bg-[#FFF9F2] px-4 py-3 text-xs text-[#735538]"
        >
          Assistant preview mode — live AI replies are temporarily unavailable.
        </div>
      )}

      {/* Chat workspace */}
      <div className="rounded-[2rem] border border-[#EFD6E3] bg-white/95 shadow-[0_14px_34px_-20px_rgba(75,42,82,0.2)] overflow-hidden flex flex-col">
        {/* Starter chips */}
        <div className="border-b border-[#F3E2EC] bg-[#FFFAFC] px-5 py-3 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={!aiAssistantConsent || sending}
              onClick={() => void sendMessage(prompt)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9D3E3] bg-white px-3 py-1.5 text-[11px] font-medium text-[#5D3B68] hover:bg-[#FCEFF5] disabled:opacity-50 cursor-pointer transition"
            >
              <Sparkles className="h-3 w-3 text-[#C26791]" />
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          className="p-5 sm:p-6 space-y-4 max-h-[440px] overflow-y-auto"
        >
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-2xl rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                    msg.safetyTriggered
                      ? "border-2 border-[#E4A0B7] bg-[#FFF4F7] text-[#66263E] space-y-3"
                      : isUser
                        ? "bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] text-white"
                        : "border border-[#EFE0EA] bg-[#FCF7FB] text-[#3E2245]"
                  }`}
                >
                  {msg.safetyTriggered && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#962B50]">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      Immediate Support Resources
                    </div>
                  )}
                  <p className="whitespace-pre-line">{msg.content}</p>
                  {msg.safetyTriggered && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href="tel:14416"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#A8375E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#8E2B4D]"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        Tele-MANAS: 14416
                      </a>
                      <a
                        href="tel:112"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9BB2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7A2342]"
                      >
                        Emergency: 112
                      </a>
                      <Link
                        href="/mentalwellbeing/resources"
                        className="inline-flex items-center rounded-full border border-[#DFC7E2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5E3868]"
                      >
                        View All Helplines
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-3xl border border-[#EFE0EA] bg-[#FCF7FB] px-4 py-2.5 text-xs text-[#7A538C]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Thinking gently...
              </div>
            </div>
          )}
        </div>

        {/* Input footer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#F3E2EC] bg-[#FFFAFC] p-4 sm:p-5 space-y-3"
        >
          <label className="inline-flex items-center gap-2 text-xs text-[#64486D] cursor-pointer">
            <input
              type="checkbox"
              checked={includeRecentContext}
              onChange={(e) => setIncludeRecentContext(e.target.checked)}
              className="rounded border-[#D8B8CE] accent-[#9E6BB8]"
            />
            <span>
              Share aggregated recent mood/stress numbers only (never private
              notes or journal entries)
            </span>
          </label>

          {notice && (
            <p className="text-[11px] text-[#7E5A88] bg-[#F7EFFA] border border-[#E6D6EE] rounded-xl px-3 py-1.5">
              {notice}
            </p>
          )}

          {error && (
            <p className="text-xs text-[#942E50] bg-[#FDF0F4] border border-[#F1C3D1] rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2.5">
            <input
              type="text"
              maxLength={1500}
              disabled={!aiAssistantConsent || sending}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                aiAssistantConsent
                  ? "Ask for calm self-care, breathing, or unwind ideas..."
                  : "Enable AI Assistant Consent in your profile to chat..."
              }
              aria-label="Message to WellHer AI Wellbeing Assistant"
              className="flex-1 rounded-full border border-[#E5CFE0] bg-white px-4 py-2.5 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!aiAssistantConsent || sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer transition"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </div>
        </form>
      </div>

      <SafetyBanner />
    </div>
  );
}
