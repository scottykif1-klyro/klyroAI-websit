import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

export function Notice({ children, tone = "success" }: { children: ReactNode; tone?: "success" | "warning" | "danger" }) {
  return (
    <p
      role="status"
      className={cn(
        "mb-6 flex items-center gap-2 rounded-xl border p-3.5 text-sm",
        tone === "success" && "border-success/30 bg-success/5 text-success",
        tone === "warning" && "border-warning/30 bg-warning/5 text-[#b54708]",
        tone === "danger" && "border-danger/30 bg-danger/5 text-danger",
      )}
    >
      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> {children}
    </p>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "brand" | "success" | "warning" | "muted" | "danger" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tone === "neutral" && "bg-surface-2 text-ink-soft",
        tone === "brand" && "bg-brand-50 text-brand-700",
        tone === "success" && "bg-success/10 text-success",
        tone === "warning" && "bg-warning/10 text-[#b54708]",
        tone === "muted" && "bg-surface-2 text-subtle",
        tone === "danger" && "bg-danger/10 text-danger",
      )}
    >
      {children}
    </span>
  );
}

export const STATUS_LABELS: Record<string, { label: string; tone: "brand" | "warning" | "success" | "muted" }> = {
  NEW: { label: "Nouvelle", tone: "brand" },
  IN_PROGRESS: { label: "En cours", tone: "warning" },
  DONE: { label: "Traitée", tone: "success" },
  ARCHIVED: { label: "Archivée", tone: "muted" },
};
