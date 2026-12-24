"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import type { JournalEntryRecord } from "@/types/mentalWellbeing";

interface JournalEditorProps {
  editingEntry: JournalEntryRecord | null;
  onCancelEdit: () => void;
  onSaved: (entry: JournalEntryRecord, isEdit: boolean) => void;
  dbConfigured: boolean;
}

const REFLECTION_PROMPTS = [
  "What felt manageable or kind to me today?",
  "What is taking up space in my mind right now, and can any piece wait until tomorrow?",
  "One small boundary or rest habit that would support me tonight:",
  "Something I noticed about my energy or mood this week:",
] as const;

const SUGGESTED_TAGS = [
  "Reflection",
  "Gratitude",
  "Evening",
  "Boundaries",
  "Calm",
  "Work-Life",
] as const;

function JournalEditorForm({
  editingEntry,
  onCancelEdit,
  onSaved,
  dbConfigured,
}: JournalEditorProps) {
  const [title, setTitle] = useState(editingEntry?.title ?? "");
  const [content, setContent] = useState(editingEntry?.content ?? "");
  const [promptUsed, setPromptUsed] = useState(editingEntry?.promptUsed ?? "");
  const [tags, setTags] = useState<string[]>(editingEntry?.tags ?? []);
  const [customTag, setCustomTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((item) => item !== tag)
        : prev.length < 8
          ? [...prev, tag]
          : prev
    );
  };

  const handleAddTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned || tags.includes(cleaned) || tags.length >= 8) return;
    setTags((prev) => [...prev, cleaned.slice(0, 30)]);
    setCustomTag("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveStatus(null);

    if (!dbConfigured) {
      setSaveStatus({
        type: "error",
        text: "Configure MONGODB_URI in frontend/.env.local to save private journal entries.",
      });
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingEntry);
      const endpoint = editingEntry
        ? `/api/mentalwellbeing/journal/${editingEntry.id}`
        : "/api/mentalwellbeing/journal";

      const response = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          tags,
          promptUsed,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: JournalEntryRecord;
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setSaveStatus({
          type: "error",
          text: payload.message ?? "Unable to save journal entry.",
        });
        return;
      }

      if (!isEdit) {
        setTitle("");
        setContent("");
        setPromptUsed("");
        setTags([]);
      }

      setSaveStatus({
        type: "success",
        text: isEdit ? "Changes saved privately." : "Saved to your private journal.",
      });
      onSaved(payload.data, isEdit);
    } catch {
      setSaveStatus({
        type: "error",
        text: "Network error while saving your entry.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3E2EC] pb-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3E2245]">
            {editingEntry ? "Edit Journal Entry" : "Write a Private Reflection"}
          </h2>
          <p className="text-xs text-[#7E6484] mt-0.5 flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-[#9A68B0]" aria-hidden="true" />
            Private to your account — never sent to AI without explicit consent.
          </p>
        </div>

        {editingEntry && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5CFE0] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Cancel Edit
          </button>
        )}
      </div>

      {/* Reflection Prompts */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#5E3868] flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#C16592]" aria-hidden="true" />
          Optional Reflection Prompts
        </p>
        <div className="flex flex-wrap gap-2">
          {REFLECTION_PROMPTS.map((prompt) => {
            const active = promptUsed === prompt;
            return (
              <button
                key={prompt}
                type="button"
                onClick={() => setPromptUsed(active ? "" : prompt)}
                className={`rounded-2xl border px-3 py-1.5 text-left text-xs transition cursor-pointer ${
                  active
                    ? "border-[#B478C2] bg-[#F7ECFB] text-[#562F69] font-medium"
                    : "border-[#EFE0EA] bg-[#FFFAFC] text-[#6E5673] hover:bg-[#FCEFF5]"
                }`}
              >
                {prompt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="mw-journal-title"
          className="text-sm font-semibold text-[#3E2245]"
        >
          Title
        </label>
        <input
          id="mw-journal-title"
          type="text"
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give this reflection a short title..."
          className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-2.5 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none focus:ring-2 focus:ring-[#E5CCF0]"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="mw-journal-content"
          className="text-sm font-semibold text-[#3E2245]"
        >
          Your thoughts
        </label>
        <textarea
          id="mw-journal-content"
          required
          rows={6}
          maxLength={8000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            promptUsed ||
            "Write freely at your own pace. Only you can read your journal entries..."
          }
          className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-3 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none focus:ring-2 focus:ring-[#E5CCF0] leading-relaxed"
        />
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#3E2245]">
          Tags <span className="font-normal text-[#8B6D90]">({tags.length}/8)</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_TAGS.map((tag) => {
            const active = tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition ${
                  active
                    ? "border-[#A973BF] bg-[#A973BF] text-white"
                    : "border-[#EAD6E3] bg-[#FFF8FB] text-[#66456C] hover:bg-[#F7E9F2]"
                }`}
              >
                {tag}
              </button>
            );
          })}
          {tags
            .filter((t) => !(SUGGESTED_TAGS as readonly string[]).includes(t))
            .map((custom) => (
              <button
                key={custom}
                type="button"
                onClick={() => toggleTag(custom)}
                className="rounded-full border border-[#A973BF] bg-[#A973BF] px-3 py-1 text-xs font-medium text-white cursor-pointer"
              >
                {custom} &times;
              </button>
            ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddTag();
              }
            }}
            maxLength={30}
            placeholder="Add custom tag..."
            className="flex-1 rounded-xl border border-[#E7D3E1] bg-white px-3 py-2 text-xs text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="inline-flex items-center gap-1 rounded-xl border border-[#DFC7DA] bg-[#FAF2F8] px-3 py-2 text-xs font-semibold text-[#643A70] hover:bg-[#F2E2F0] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Save status + submit */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving
            ? "Saving..."
            : editingEntry
              ? "Save Changes"
              : "Save Entry"}
        </button>

        {saveStatus && (
          <span
            role="status"
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              saveStatus.type === "success"
                ? "text-[#2F6444]"
                : "text-[#942E50]"
            }`}
          >
            {saveStatus.type === "success" && (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            {saveStatus.text}
          </span>
        )}
      </div>
    </form>
  );
}

export function JournalEditor(props: JournalEditorProps) {
  return <JournalEditorForm key={props.editingEntry?.id ?? "new"} {...props} />;
}
