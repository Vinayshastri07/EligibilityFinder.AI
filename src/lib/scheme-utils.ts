import type { ApplicationStatus, MatchResult, Scheme } from "./types";

export interface ApplicationState {
  status: ApplicationStatus;
  label: string;
  tone: "green" | "red" | "amber" | "slate" | "blue";
  daysLeft?: number;
}

const DAY = 86400000;

/** Never trust a stored "open" flag if the deadline has passed. */
export function getApplicationState(scheme: Scheme, now: Date = new Date()): ApplicationState {
  const deadline = scheme.applicationDeadline ? new Date(scheme.applicationDeadline + "T23:59:59") : null;
  const start = scheme.applicationStartDate ? new Date(scheme.applicationStartDate + "T00:00:00") : null;

  if (deadline && deadline.getTime() < now.getTime())
    return { status: "closed", label: "Applications closed", tone: "red" };
  if (start && start.getTime() > now.getTime())
    return { status: "upcoming", label: `Opens ${formatDate(scheme.applicationStartDate!)}`, tone: "blue" };

  if (scheme.applicationStatus === "closed") return { status: "closed", label: "Applications closed", tone: "red" };
  if (scheme.applicationStatus === "upcoming") return { status: "upcoming", label: "Opening soon", tone: "blue" };
  if (scheme.applicationStatus === "unknown") return { status: "unknown", label: "Status unknown", tone: "slate" };

  if (deadline) {
    const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / DAY);
    return { status: "open", label: daysLeft <= 30 ? `Closing in ${daysLeft} days` : "Open", tone: daysLeft <= 30 ? "amber" : "green", daysLeft };
  }
  return { status: scheme.applicationStatus, label: scheme.applicationStatus === "rolling" ? "Open (rolling)" : "Open", tone: "green" };
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function verificationLabel(scheme: Scheme): string {
  if (scheme.dataStatus === "fictional_demo") return "Fictional demo listing";
  if (!scheme.lastVerifiedAt) return "Not yet verified";
  return `Verified ${formatDate(scheme.lastVerifiedAt)}`;
}

/** Information is flagged as stale if never verified or last verified over 180 days ago. */
export function isUnverified(scheme: Scheme, now: Date = new Date()): boolean {
  if (scheme.dataStatus !== "verified" || !scheme.lastVerifiedAt) return true;
  return now.getTime() - new Date(scheme.lastVerifiedAt).getTime() > 180 * DAY;
}

export type SortKey = "match" | "benefit" | "deadline" | "updated";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "match", label: "Best eligibility match" },
  { value: "benefit", label: "Highest benefit" },
  { value: "deadline", label: "Closest deadline" },
  { value: "updated", label: "Recently updated" },
];

function deadlineRank(s: Scheme, now: Date): number {
  const state = getApplicationState(s, now);
  if (state.status === "closed") return Number.MAX_SAFE_INTEGER; // closed last
  if (!s.applicationDeadline) return Number.MAX_SAFE_INTEGER - 1; // rolling / unknown after dated ones
  return new Date(s.applicationDeadline).getTime();
}

const STATUS_RANK = { eligible: 0, potential: 1, not_eligible: 2 } as const;

export function sortSchemes(
  schemes: Scheme[],
  sort: SortKey,
  results: Map<string, MatchResult> | null,
  now: Date = new Date(),
): Scheme[] {
  const copy = [...schemes];
  copy.sort((a, b) => {
    switch (sort) {
      case "benefit":
        return b.benefitValue - a.benefitValue;
      case "deadline":
        return deadlineRank(a, now) - deadlineRank(b, now);
      case "updated":
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      case "match": {
        const ra = results?.get(a.id);
        const rb = results?.get(b.id);
        if (!ra || !rb) return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        return (
          STATUS_RANK[ra.status] - STATUS_RANK[rb.status] ||
          Number(rb.interestMatch) - Number(ra.interestMatch) ||
          rb.matchPercentage - ra.matchPercentage ||
          b.benefitValue - a.benefitValue
        );
      }
    }
  });
  return copy;
}
