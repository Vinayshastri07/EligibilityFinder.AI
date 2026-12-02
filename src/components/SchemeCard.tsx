import Link from "next/link";
import { ArrowRight, CalendarClock, Check, ChevronDown, ExternalLink, FileText, Landmark, ShieldQuestion, X } from "lucide-react";
import type { MatchResult, Scheme } from "@/lib/types";
import { BENEFIT_TYPE_LABELS, LEVEL_LABELS } from "@/lib/options";
import { describeConditions } from "@/lib/eligibility";
import { formatDate, getApplicationState, verificationLabel } from "@/lib/scheme-utils";
import { ApplicationBadge, MatchRing, StatusBadge, UnverifiedBadge } from "./Badges";

export function SchemeCard({ scheme, result, now }: { scheme: Scheme; result?: MatchResult; now: Date }) {
  const appState = getApplicationState(scheme, now);
  const conditions = describeConditions(scheme).slice(0, 3);
  const muted = result?.status === "not_eligible";

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-5 shadow-soft transition hover:shadow-lift ${
        muted ? "border-slate-200 opacity-95" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800">{scheme.category}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              {scheme.state ? scheme.state : LEVEL_LABELS[scheme.level]}
            </span>
          </div>
          <h3 className="mt-3 text-lg font-extrabold leading-snug text-slate-900">
            <Link href={`/schemes/${scheme.slug}`} className="hover:text-brand-700">
              {scheme.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <Landmark className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{scheme.department}</span>
          </p>
        </div>
        {result && <MatchRing value={result.matchPercentage} status={result.status} />}
      </div>

      {result && (
        <div className="mt-3">
          <StatusBadge status={result.status} />
          {result.interestMatch && (
            <span className="ml-2 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">Matches your interest</span>
          )}
        </div>
      )}

      <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {BENEFIT_TYPE_LABELS[scheme.benefitType]}
        </p>
        <p className="mt-0.5 text-base font-bold text-brand-900">{scheme.benefitAmount}</p>
      </div>

      {result && (
        <div className="mt-4 space-y-2 text-sm">
          <p className="leading-relaxed text-slate-700">{result.explanation}</p>
        </div>
      )}

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Key conditions</p>
        <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
          {conditions.length ? (
            conditions.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden />
                <span>{c}</span>
              </li>
            ))
          ) : (
            <li className="text-slate-500">No specific conditions listed — check the official source.</li>
          )}
        </ul>
      </div>

      {result && (result.matchedConditions.length > 0 || result.failedConditions.length > 0 || result.missingInformation.length > 0) && (
        <details className="group mt-4 rounded-xl border border-slate-200">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between px-3.5 py-2 text-sm font-bold text-brand-800">
            Why this result?
            <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-3 border-t border-slate-100 px-3.5 py-3 text-sm">
            {result.matchedConditions.length > 0 && (
              <ReasonList title="Why you qualify" tone="green" items={result.matchedConditions.map((c) => c.detail)} />
            )}
            {result.failedConditions.length > 0 && (
              <ReasonList title="Requirements not met" tone="red" items={result.failedConditions.map((c) => c.detail)} />
            )}
            {result.missingInformation.length > 0 && (
              <ReasonList title="Missing information / to verify" tone="amber" items={result.missingInformation.map((c) => `${c.label}: ${c.detail}`)} />
            )}
          </div>
        </details>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ApplicationBadge state={appState} />
        {scheme.applicationDeadline && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
            <CalendarClock className="size-3.5" aria-hidden />
            Deadline {formatDate(scheme.applicationDeadline)}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
        <FileText className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          <span className="font-semibold text-slate-600">Documents:</span> {scheme.documents.slice(0, 3).join(", ")}
          {scheme.documents.length > 3 && ` +${scheme.documents.length - 3} more`}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {scheme.dataStatus === "verified" ? (
          <span className="text-xs text-slate-500">{verificationLabel(scheme)}</span>
        ) : (
          <UnverifiedBadge fictional={scheme.dataStatus === "fictional_demo"} />
        )}
        <span className="text-xs text-slate-500">· Last verified: {scheme.lastVerifiedAt ? formatDate(scheme.lastVerifiedAt) : "never"}</span>
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row">
        <Link
          href={`/schemes/${scheme.slug}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
        >
          View details <ArrowRight className="size-4" aria-hidden />
        </Link>
        <a
          href={scheme.officialWebsite}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50"
        >
          Official site <ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
      <a
        href={scheme.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1 self-start text-xs text-slate-500 underline-offset-2 hover:text-brand-700 hover:underline"
      >
        <ShieldQuestion className="size-3.5" aria-hidden /> Source: {safeHost(scheme.sourceUrl)}
      </a>
    </article>
  );
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function ReasonList({ title, tone, items }: { title: string; tone: "green" | "red" | "amber"; items: string[] }) {
  const color = tone === "green" ? "text-emerald-700" : tone === "red" ? "text-red-700" : "text-amber-700";
  return (
    <div>
      <p className={`text-xs font-bold uppercase tracking-wide ${color}`}>{title}</p>
      <ul className="mt-1.5 space-y-1.5 text-slate-700">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            {tone === "green" ? (
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
            ) : tone === "red" ? (
              <X className="mt-0.5 size-4 shrink-0 text-red-600" aria-hidden />
            ) : (
              <ShieldQuestion className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
            )}
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
