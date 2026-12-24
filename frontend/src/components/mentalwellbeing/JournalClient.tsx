"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { BookHeart, Compass } from "lucide-react";
import { JournalEditor } from "@/components/mentalwellbeing/JournalEditor";
import { JournalList } from "@/components/mentalwellbeing/JournalList";
import { GroundingCard } from "@/components/mentalwellbeing/GroundingCard";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { JournalEntryRecord } from "@/types/mentalWellbeing";

interface JournalClientProps {
  initialEntries: JournalEntryRecord[];
  initialTotal: number;
  initialTotalPages: number;
  initialTags: string[];
  dbConfigured: boolean;
}

export function JournalClient({
  initialEntries,
  initialTotal,
  initialTotalPages,
  initialTags,
  dbConfigured,
}: JournalClientProps) {
  const [section, setSection] = useState<"journal" | "grounding">("journal");
  const [entries, setEntries] = useState<JournalEntryRecord[]>(initialEntries);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [availableTags, setAvailableTags] = useState<string[]>(initialTags);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntryRecord | null>(
    null
  );

  const fetchEntries = useCallback(
    async (nextPage: number, nextQuery: string, nextTag: string) => {
      if (!dbConfigured) return;
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: "8",
        });
        if (nextQuery.trim()) params.set("q", nextQuery.trim());
        if (nextTag) params.set("tag", nextTag);

        const response = await fetch(
          `/api/mentalwellbeing/journal?${params.toString()}`
        );
        const payload = (await response.json()) as {
          success: boolean;
          data?: {
            entries: JournalEntryRecord[];
            total: number;
            page: number;
            totalPages: number;
            availableTags: string[];
          };
        };

        if (response.ok && payload.success && payload.data) {
          setEntries(payload.data.entries);
          setTotal(payload.data.total);
          setPage(payload.data.page);
          setTotalPages(payload.data.totalPages);
          setAvailableTags(payload.data.availableTags);
        }
      } finally {
        setLoading(false);
      }
    },
    [dbConfigured]
  );

  const handleSaved = () => {
    setEditingEntry(null);
    void fetchEntries(1, searchQuery, selectedTag);
  };

  const handleDelete = async (id: string) => {
    const response = await fetch(`/api/mentalwellbeing/journal/${id}`, {
      method: "DELETE",
    });
    if (response.ok) {
      if (editingEntry?.id === id) setEditingEntry(null);
      await fetchEntries(page, searchQuery, selectedTag);
    }
  };

  const handleLogGrounding = async () => {
    if (!dbConfigured) return;
    await fetch("/api/mentalwellbeing/practices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "grounding",
        practiceKey: "grounding-5-4-3-2-1",
        title: "5-4-3-2-1 Sensory Grounding",
        durationMinutes: 4,
      }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ECCBD9] bg-white/90 px-3 py-1 text-xs font-medium text-[#7C4C6A]">
            <BookHeart
              className="h-3.5 w-3.5 text-[#BC5C88]"
              aria-hidden="true"
            />
            Private Journal &amp; Grounding
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Quiet Reflection Space
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Write privately in your personal journal or walk step by step
            through a calm 5-4-3-2-1 sensory grounding exercise.
          </p>
        </div>

        <Link
          href="/mentalwellbeing"
          className="self-start sm:self-auto rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
        >
          Back to Hub
        </Link>
      </div>

      {/* Section Switcher */}
      <div className="inline-flex rounded-full border border-[#ECD6E3] bg-white p-1 shadow-sm">
        <button
          type="button"
          onClick={() => setSection("journal")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
            section === "journal"
              ? "bg-[#9E6BB8] text-white"
              : "text-[#63436D] hover:bg-[#FCEFF5]"
          }`}
        >
          <BookHeart className="h-3.5 w-3.5" />
          Private Journal
        </button>
        <button
          type="button"
          onClick={() => setSection("grounding")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
            section === "grounding"
              ? "bg-[#9E6BB8] text-white"
              : "text-[#63436D] hover:bg-[#FCEFF5]"
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          5-4-3-2-1 Grounding
        </button>
      </div>

      {section === "journal" ? (
        <div className="space-y-6">
          <JournalEditor
            editingEntry={editingEntry}
            onCancelEdit={() => setEditingEntry(null)}
            onSaved={handleSaved}
            dbConfigured={dbConfigured}
          />
          <JournalList
            entries={entries}
            availableTags={availableTags}
            total={total}
            page={page}
            totalPages={totalPages}
            searchQuery={searchQuery}
            selectedTag={selectedTag}
            loading={loading}
            onSearchChange={(q) => {
              setSearchQuery(q);
              void fetchEntries(1, q, selectedTag);
            }}
            onTagChange={(tag) => {
              setSelectedTag(tag);
              void fetchEntries(1, searchQuery, tag);
            }}
            onPageChange={(nextPage) => {
              void fetchEntries(nextPage, searchQuery, selectedTag);
            }}
            onEdit={(entry) => {
              setEditingEntry(entry);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onDelete={handleDelete}
          />
        </div>
      ) : (
        <GroundingCard onComplete={handleLogGrounding} />
      )}

      <SafetyBanner compact />
    </div>
  );
}
