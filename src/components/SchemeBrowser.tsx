"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ClipboardList, SearchX, Search, SlidersHorizontal, X } from "lucide-react";
import type { EligibilityStatus, FilterTag, Scheme, SchemeLevel } from "@/lib/types";
import { evaluateAll } from "@/lib/eligibility";
import { FILTER_TAGS, INDIAN_STATES, LEVEL_LABELS } from "@/lib/options";
import { SORT_OPTIONS, sortSchemes, type SortKey } from "@/lib/scheme-utils";
import { searchSchemes } from "@/lib/search";
import { useProfile } from "@/lib/profile-store";
import { SchemeCard } from "./SchemeCard";

type Tab = "all" | EligibilityStatus;

const EXAMPLE_QUERIES = [
  "Scholarship for college students",
  "Subsidy for solar panels",
  "Pension for senior citizens",
  "Loans for small businesses",
  "Benefits for women",
];

const PAGE_SIZE = 9;

interface Props {
  schemes: Scheme[];
  mode: "explore" | "results";
  initialQuery?: string;
  initialTag?: string;
}

export function SchemeBrowser({ schemes, mode, initialQuery = "", initialTag = "all" }: Props) {
  const { profile } = useProfile();
  const now = useMemo(() => new Date(), []);
  const results = useMemo(() => (profile ? evaluateAll(profile, schemes) : null), [profile, schemes]);

  const [query, setQuery] = useState(initialQuery);
  const [tag, setTag] = useState<FilterTag | "all">(
    FILTER_TAGS.some((t) => t.id === initialTag) ? (initialTag as FilterTag) : "all",
  );
  const [level, setLevel] = useState<SchemeLevel | "all">("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [sort, setSort] = useState<SortKey | null>(null);
  const [tabChoice, setTabChoice] = useState<Tab | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // 1) search + facet filters (status tab is applied afterwards so tab counts stay accurate)
  const filtered = useMemo(() => {
    return searchSchemes(schemes, query).filter(
      (s) =>
        (tag === "all" || s.tags.includes(tag)) &&
        (level === "all" || s.level === level) &&
        (stateFilter === "all" || !s.state || s.state === stateFilter),
    );
  }, [schemes, query, tag, level, stateFilter]);

  const counts = useMemo(() => {
    const c = { all: filtered.length, eligible: 0, potential: 0, not_eligible: 0 };
    if (results) for (const s of filtered) c[results.get(s.id)!.status]++;
    return c;
  }, [filtered, results]);

  const defaultTab: Tab = mode === "results" && results ? (counts.eligible ? "eligible" : counts.potential ? "potential" : "all") : "all";
  const tab = results ? (tabChoice ?? defaultTab) : "all";

  const effectiveSort: SortKey = sort ?? (results ? "match" : "updated");
  const visible = useMemo(() => {
    let list = filtered;
    if (results && tab !== "all") list = list.filter((s) => results.get(s.id)!.status === tab);
    // keep search relevance order unless the user picked a sort
    if (query.trim() && sort === null) return list;
    return sortSchemes(list, effectiveSort, results, now);
  }, [filtered, results, tab, query, sort, effectiveSort, now]);

  const activeFilters = (tag !== "all" ? 1 : 0) + (level !== "all" ? 1 : 0) + (stateFilter !== "all" ? 1 : 0) + (query.trim() ? 1 : 0);

  function reset() {
    setQuery("");
    setTag("all");
    setLevel("all");
    setStateFilter("all");
    setTabChoice(null);
    setLimit(PAGE_SIZE);
  }

  const tabs: { id: Tab; label: string; color: string }[] = [
    { id: "all", label: "All", color: "bg-slate-800" },
    { id: "eligible", label: "Eligible", color: "bg-emerald-600" },
    { id: "potential", label: "Potentially eligible", color: "bg-amber-500" },
    { id: "not_eligible", label: "Not eligible", color: "bg-red-600" },
  ];

  return (
    <div>
      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-soft sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search schemes</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder="Try “scholarship for college students”"
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
          <div className="flex gap-2">
            <label className="flex-1 sm:flex-none">
              <span className="sr-only">Sort by</span>
              <select
                value={effectiveSort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
              >
                {SORT_OPTIONS.filter((o) => o.value !== "match" || results).map((o) => (
                  <option key={o.value} value={o.value}>
                    Sort: {o.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <SlidersHorizontal className="size-4" aria-hidden /> Filters
              {activeFilters > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-brand-700 text-xs text-white">{activeFilters}</span>
              )}
            </button>
          </div>
        </div>

        {!query && mode === "explore" && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Try:</span>
            {EXAMPLE_QUERIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuery(q)}
                className="rounded-full bg-brand-50 px-3 py-1.5 font-semibold text-brand-800 hover:bg-brand-100"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Category chips */}
        <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by category">
          <Chip active={tag === "all"} onClick={() => setTag("all")}>All schemes</Chip>
          {FILTER_TAGS.map((t) => (
            <Chip key={t.id} active={tag === t.id} onClick={() => setTag(t.id)}>
              {t.label}
            </Chip>
          ))}
        </div>

        {filtersOpen && (
          <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Provider</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filter by provider">
                <Chip active={level === "all"} onClick={() => setLevel("all")}>Any</Chip>
                {(Object.keys(LEVEL_LABELS) as SchemeLevel[]).map((l) => (
                  <Chip key={l} active={level === l} onClick={() => setLevel(l)}>
                    {l === "state" ? "State schemes" : l === "central" ? "Central government" : l === "ngo" ? "NGO schemes" : "Private organisation"}
                  </Chip>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Available in</span>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
              >
                <option value="all">All of India</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      {/* Eligibility tabs */}
      {results && (
        <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Eligibility status">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              type="button"
              onClick={() => {
                setTabChoice(t.id);
                setLimit(PAGE_SIZE);
              }}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
                tab === t.id ? "bg-brand-900 text-white shadow-soft" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className={`size-2.5 rounded-full ${t.color}`} aria-hidden />
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-xs ${tab === t.id ? "bg-white/20" : "bg-slate-100"}`}>{counts[t.id]}</span>
            </button>
          ))}
        </div>
      )}

      {/* Count */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600" aria-live="polite">
          {visible.length} {visible.length === 1 ? "scheme" : "schemes"} found
        </p>
        {activeFilters > 0 && (
          <button type="button" onClick={reset} className="text-sm font-semibold text-brand-700 hover:underline">
            Clear all filters
          </button>
        )}
      </div>

      {/* Grid */}
      {visible.length > 0 ? (
        <>
          <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.slice(0, limit).map((s) => (
              <SchemeCard key={s.id} scheme={s} result={results?.get(s.id)} now={now} />
            ))}
          </div>
          {visible.length > limit && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE_SIZE)}
                className="min-h-12 rounded-xl border border-slate-300 bg-white px-6 text-sm font-bold text-slate-700 shadow-soft hover:bg-slate-50"
              >
                Show more schemes ({visible.length - limit} left)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <SearchX className="mx-auto size-10 text-slate-400" aria-hidden />
          <h3 className="mt-3 text-lg font-extrabold text-slate-900">No schemes match these filters</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Try a simpler search, remove a filter{results ? ", or switch to another eligibility tab" : ""}.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <button type="button" onClick={reset} className="min-h-11 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white hover:bg-brand-800">
              Clear filters
            </button>
            {!profile && (
              <Link href="/assessment" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50">
                <ClipboardList className="size-4" aria-hidden /> Check my eligibility
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition ${
        active ? "bg-brand-700 text-white shadow-soft" : "bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-800"
      }`}
    >
      {children}
    </button>
  );
}
