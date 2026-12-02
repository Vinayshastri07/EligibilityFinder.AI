import { AlertTriangle, CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { EligibilityStatus } from "@/lib/types";
import type { ApplicationState } from "@/lib/scheme-utils";

export const STATUS_META: Record<
  EligibilityStatus,
  { label: string; classes: string; ring: string; icon: ReactNode }
> = {
  eligible: {
    label: "Eligible",
    classes: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    ring: "#059669",
    icon: <CheckCircle2 className="size-4" aria-hidden />,
  },
  potential: {
    label: "Potentially eligible",
    classes: "bg-amber-50 text-amber-800 ring-amber-200",
    ring: "#d97706",
    icon: <AlertTriangle className="size-4" aria-hidden />,
  },
  not_eligible: {
    label: "Not eligible",
    classes: "bg-red-50 text-red-800 ring-red-200",
    ring: "#dc2626",
    icon: <XCircle className="size-4" aria-hidden />,
  },
};

export function StatusBadge({ status }: { status: EligibilityStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${m.classes}`}>
      {m.icon}
      {m.label}
    </span>
  );
}

export function MatchRing({ value, status, size = 56 }: { value: number; status: EligibilityStatus; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${value} percent match with known criteria`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={5} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={STATUS_META[status].ring}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-extrabold text-slate-800">{value}%</span>
    </div>
  );
}

const TONES: Record<ApplicationState["tone"], string> = {
  green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  red: "bg-red-50 text-red-800 ring-red-200",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  blue: "bg-brand-50 text-brand-800 ring-brand-200",
};

export function ApplicationBadge({ state }: { state: ApplicationState }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${TONES[state.tone]}`}>
      {state.status === "unknown" && <CircleHelp className="size-3.5" aria-hidden />}
      {state.label}
    </span>
  );
}

export function UnverifiedBadge({ fictional = false }: { fictional?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
      <AlertTriangle className="size-3.5 text-amber-600" aria-hidden />
      {fictional ? "Fictional demo" : "Demo data · unverified"}
    </span>
  );
}
