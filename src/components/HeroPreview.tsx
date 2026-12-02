import { BadgeCheck, MapPin } from "lucide-react";
import { getAllSchemes } from "@/data";
import { evaluateAll } from "@/lib/eligibility";
import { sortSchemes } from "@/lib/scheme-utils";
import type { UserProfile } from "@/lib/types";
import { MatchRing, StatusBadge } from "./Badges";

// An illustrative persona. The cards below are produced by the REAL matching engine,
// not hardcoded, so the preview always reflects how the product behaves.
const SAMPLE: UserProfile = {
  roles: ["student"],
  age: 19,
  state: "Karnataka",
  area: "rural",
  gender: "female",
  incomeBracket: "1to2.5",
  socialCategory: "sc",
  minority: "no",
  disability: "no",
  bankAccount: "yes",
  student: { level: "undergraduate", institution: "government", seekingScholarship: "yes" },
};

export function HeroPreview() {
  const schemes = getAllSchemes();
  const results = evaluateAll(SAMPLE, schemes);
  const top = sortSchemes(schemes, "match", results)
    .filter((s) => results.get(s.id)!.status !== "not_eligible")
    .slice(0, 3);
  const eligible = [...results.values()].filter((r) => r.status === "eligible").length;
  const potential = [...results.values()].filter((r) => r.status === "potential").length;

  return (
    <div className="relative mx-auto w-full max-w-md animate-float" aria-label="Preview of the results screen using an example profile">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-200/60 to-emerald-200/50 blur-2xl" aria-hidden />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lift">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Example profile</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              19-year-old student <MapPin className="size-3.5 text-slate-400" aria-hidden /> Karnataka
            </p>
          </div>
          <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <BadgeCheck className="size-5" aria-hidden />
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="text-2xl font-extrabold text-emerald-700">{eligible}</p>
            <p className="text-xs font-semibold text-emerald-800">Eligible</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-3">
            <p className="text-2xl font-extrabold text-amber-700">{potential}</p>
            <p className="text-xs font-semibold text-amber-800">Potentially eligible</p>
          </div>
        </div>

        <ul className="mt-4 space-y-3">
          {top.map((s) => {
            const r = results.get(s.id)!;
            return (
              <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                <MatchRing value={r.matchPercentage} status={r.status} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{s.name}</p>
                  <p className="truncate text-xs text-slate-500">{s.benefitAmount}</p>
                  <div className="mt-1.5">
                    <StatusBadge status={r.status} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-center text-[11px] text-slate-400">Illustration using sample data — screening only, not an approval.</p>
      </div>
    </div>
  );
}
