import Link from "next/link";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-[#E5CFE0] bg-[#FFFAFC] px-6 py-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="h-12 w-12 rounded-2xl bg-[#F5EAF8] border border-[#E4D3EE] text-[#84539E] flex items-center justify-center">
        {icon}
      </div>
      <div className="space-y-1 max-w-md">
        <h3 className="text-base font-semibold text-[#3E2245]">{title}</h3>
        <p className="text-sm text-[#745B7A] leading-relaxed">{description}</p>
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-1 inline-flex items-center justify-center rounded-full bg-[#9E6BB8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 inline-flex items-center justify-center rounded-full bg-[#9E6BB8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
