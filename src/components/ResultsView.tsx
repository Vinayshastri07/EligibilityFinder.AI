"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ClipboardList, Pencil, ShieldCheck } from "lucide-react";
import type { Scheme } from "@/lib/types";
import { evaluateAll } from "@/lib/eligibility";
import { useProfile } from "@/lib/profile-store";
import { INCOME_BRACKETS, ROLE_LABELS } from "@/lib/options";
import { SchemeBrowser } from "./SchemeBrowser";

export function ResultsView({ schemes }: { schemes: Scheme[] }) {
  const { profile, ready } = useProfile();
  const counts = useMemo(() => {
    const c = { eligible: 0, potential: 0, not_eligible: 0 };
    if (profile) for (const r of evaluateAll(profile, schemes).values()) c[r.status]++;
    return c;
  }, [profile, schemes]);

  if (!ready) {
    return (
      <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading your results">
        <div className="h-10 w-2/3 rounded-xl bg-slate-200" />
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-soft">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <ClipboardList className="size-7" aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-brand-950">No results yet</h1>
        <p className="mt-2 text-slate-600">
          Take the short eligibility check and we will show the schemes that match your profile. No sign-up needed.
        </p>
        <Link
          href="/assessment"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-700 px-6 text-base font-bold text-white shadow-soft hover:bg-brand-800"
        >
          Check my eligibility
        </Link>
      </div>
    );
  }

  const income = INCOME_BRACKETS.find((b) => b.id === profile.incomeBracket)?.label;
  const chips = [
    profile.age !== undefined ? `${profile.age} years` : null,
    profile.state ?? null,
    ...profile.roles.map((r) => ROLE_LABELS[r]),
    income ? `Income: ${income}` : null,
  ].filter(Boolean) as string[];

  const tiles = [
    { label: "Eligible", value: counts.eligible, classes: "border-emerald-200 bg-emerald-50 text-emerald-800", note: "Meet every condition we could check" },
    { label: "Potentially eligible", value: counts.potential, classes: "border-amber-200 bg-amber-50 text-amber-800", note: "Need more info or verification" },
    { label: "Not eligible", value: counts.not_eligible, classes: "border-red-200 bg-red-50 text-red-800", note: "A required condition is not met" },
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
            {profile.name ? `${profile.name}, here are your results` : "Your scheme results"}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span key={c} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                {c}
              </span>
            ))}
          </div>
        </div>
        <Link
          href="/assessment"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 shadow-soft hover:bg-slate-50"
        >
          <Pencil className="size-4" aria-hidden /> Update my answers
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className={`rounded-2xl border p-4 ${t.classes}`}>
            <p className="text-3xl font-extrabold">{t.value}</p>
            <p className="text-sm font-bold">{t.label}</p>
            <p className="text-xs opacity-80">{t.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900" role="note">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
        <p className="leading-relaxed">
          <strong>This is a screening, not an approval.</strong> We compare your answers with each scheme&apos;s published
          rules. Final eligibility is decided only by the official authority after verifying your documents. Schemes
          here use sample data and are marked unverified — always check the official website.
        </p>
      </div>

      <div className="mt-8">
        <SchemeBrowser schemes={schemes} mode="results" />
      </div>
    </div>
  );
}
