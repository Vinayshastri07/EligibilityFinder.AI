"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Check, ClipboardList, ShieldQuestion, X } from "lucide-react";
import type { Scheme } from "@/lib/types";
import { evaluateScheme } from "@/lib/eligibility";
import { useProfile } from "@/lib/profile-store";
import { MatchRing, StatusBadge } from "./Badges";

export function MatchPanel({ scheme }: { scheme: Scheme }) {
  const { profile, ready } = useProfile();
  const result = useMemo(() => (profile ? evaluateScheme(profile, scheme) : null), [profile, scheme]);

  if (!ready) {
    return <div className="h-40 animate-pulse rounded-2xl bg-slate-200" aria-busy="true" />;
  }

  if (!profile || !result) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <ClipboardList className="size-6" aria-hidden />
        </span>
        <h2 className="mt-3 text-lg font-extrabold text-slate-900">Do you qualify?</h2>
        <p className="mt-1 text-sm text-slate-600">
          Answer a few questions and we will check your profile against this scheme&apos;s rules — no sign-up needed.
        </p>
        <Link
          href="/assessment"
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-700 px-4 text-sm font-bold text-white hover:bg-brand-800"
        >
          Check my eligibility
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Your eligibility</h2>
          <div className="mt-2">
            <StatusBadge status={result.status} />
          </div>
        </div>
        <MatchRing value={result.matchPercentage} status={result.status} size={64} />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">{result.explanation}</p>

      <div className="mt-4 space-y-4 text-sm">
        {result.matchedConditions.length > 0 && (
          <Group title="Why you qualify" tone="green" items={result.matchedConditions.map((c) => c.detail)} />
        )}
        {result.failedConditions.length > 0 && (
          <Group title="Requirements not met" tone="red" items={result.failedConditions.map((c) => c.detail)} />
        )}
        {result.missingInformation.length > 0 && (
          <Group title="Missing information" tone="amber" items={result.missingInformation.map((c) => `${c.label}: ${c.detail}`)} />
        )}
      </div>
      <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        This is a screening based on your answers — not an approval. The official authority makes the final decision.
      </p>
      <Link href="/assessment" className="mt-3 inline-block text-sm font-bold text-brand-700 hover:underline">
        Update my answers
      </Link>
    </div>
  );
}

function Group({ title, tone, items }: { title: string; tone: "green" | "red" | "amber"; items: string[] }) {
  const color = tone === "green" ? "text-emerald-700" : tone === "red" ? "text-red-700" : "text-amber-700";
  const Icon = tone === "green" ? Check : tone === "red" ? X : ShieldQuestion;
  const iconColor = tone === "green" ? "text-emerald-600" : tone === "red" ? "text-red-600" : "text-amber-600";
  return (
    <div>
      <p className={`text-xs font-bold uppercase tracking-wide ${color}`}>{title}</p>
      <ul className="mt-1.5 space-y-1.5 text-slate-700">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <Icon className={`mt-0.5 size-4 shrink-0 ${iconColor}`} aria-hidden />
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
