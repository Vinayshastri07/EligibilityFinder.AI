import type { Scheme } from "@/lib/types";
import { centralSchemes } from "./schemes-central";
import { stateSchemes, nonGovernmentSchemes } from "./schemes-other";

/**
 * Data access layer. Phase 1 reads from local demo data.
 * Phase 2: replace these functions with Supabase / Postgres queries — the rest of the
 * app only depends on these functions and the `Scheme` type.
 */
export const allSchemes: Scheme[] = [...centralSchemes, ...stateSchemes, ...nonGovernmentSchemes];

export function getAllSchemes(): Scheme[] {
  return allSchemes;
}

export function getSchemeBySlug(slug: string): Scheme | undefined {
  return allSchemes.find((s) => s.slug === slug);
}

export const POPULAR_SCHEME_IDS = [
  "c-pm-kisan",
  "c-post-matric-sc",
  "c-mudra",
  "c-pmay-g",
  "c-vay-vandana",
  "c-surya-ghar",
];

export function getPopularSchemes(): Scheme[] {
  return POPULAR_SCHEME_IDS.map((id) => allSchemes.find((s) => s.id === id)).filter(
    (s): s is Scheme => Boolean(s),
  );
}
