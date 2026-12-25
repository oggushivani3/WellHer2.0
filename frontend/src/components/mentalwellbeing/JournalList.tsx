"use client";

import { useState } from "react";
import {
  BookHeart,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import type { JournalEntryRecord } from "@/types/mentalWellbeing";

interface JournalListProps {
  entries: JournalEntryRecord[];
  availableTags: string[];
  total: number;
  page: number;
  totalPages: number;
  searchQuery: string;
  selectedTag: string;
  loading: boolean;
  onSearchChange: (q: string) => void;
  onTagChange: (tag: string) => void;
  onPageChange: (page: number) => void;
  onEdit: (entry: JournalEntryRecord) => void;
  onDelete: (id: string) => Promise<void>;
}

export function JournalList({
  entries,
  availableTags,
  total,
  page,
  totalPages,
  searchQuery,
  selectedTag,
  loading,
  onSearchChange,
  onTagChange,
  onPageChange,
  onEdit,
  onDelete,
}: JournalListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-label="Journal history"
      className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3E2245]">
            Journal History
          </h2>
          <p className="text-xs text-[#7E6484]">
            {total} private entr{total === 1 ? "y" : "ies"}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search entries..."
            aria-label="Search journal entries"
            className="w-full rounded-full border border-[#E7D3E1] bg-[#FFFAFC] py-2 pl-10 pr-4 text-xs text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none"
          />
        </div>
      </div>

      {/* Tag filter chips */}
      {availableTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onTagChange("")}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
              selectedTag === ""
                ? "border-[#9E6BB8] bg-[#9E6BB8] text-white"
                : "border-[#E9D4E2] bg-white text-[#64426D] hover:bg-[#FCEFF5]"
            }`}
          >
            All Tags
          </button>
          {availableTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagChange(selectedTag === tag ? "" : tag)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                selectedTag === tag
                  ? "border-[#9E6BB8] bg-[#9E6BB8] text-white"
                  : "border-[#E9D4E2] bg-white text-[#64426D] hover:bg-[#FCEFF5]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-2 text-xs text-[#7A538C]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Loading entries...
        </div>
      )}

      {entries.length === 0 ? (
        <EmptyState
          icon={<BookHeart className="h-5 w-5" />}
          title="No journal entries found"
          description={
            searchQuery || selectedTag
              ? "Try clearing your search or tag filter."
              : "Use the writing space above whenever you feel like putting thoughts on paper."
          }
        />
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const wasEdited =
              new Date(entry.updatedAt).getTime() -
                new Date(entry.createdAt).getTime() >
              5000;
            return (
              <article
                key={entry.id}
                className="rounded-3xl border border-[#F0DCE6] bg-[#FFFAFC] p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                      {entry.title}
                    </h3>
                    <p className="text-[11px] text-[#8B6D90]">
                      Created {new Date(entry.createdAt).toLocaleString()}
                      {wasEdited &&
                        ` · Updated ${new Date(entry.updatedAt).toLocaleString()}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E2CCE0] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    {confirmDeleteId === entry.id ? (
                      <button
                        type="button"
                        disabled={deletingId === entry.id}
                        onClick={() => handleDelete(entry.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#C94D73] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AE3B5F] cursor-pointer disabled:opacity-60"
                      >
                        {deletingId === entry.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#F2C9D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#A13D61] hover:bg-[#FDF0F4] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {entry.promptUsed && (
                  <p className="rounded-xl bg-[#F7EFFA] border border-[#E7D6EE] px-3 py-1.5 text-[11px] text-[#6B437A]">
                    Prompt: {entry.promptUsed}
                  </p>
                )}

                <p className="text-sm text-[#543B5B] whitespace-pre-line leading-relaxed">
                  {entry.content}
                </p>

                {entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#FCEEF5] border border-[#F0D6E4] px-2.5 py-0.5 text-[10px] font-medium text-[#7A3F60]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 border-t border-[#F3E2EC]">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E4CEE0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] disabled:opacity-45 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <span className="text-xs text-[#7E6484]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E4CEE0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] disabled:opacity-45 cursor-pointer"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
