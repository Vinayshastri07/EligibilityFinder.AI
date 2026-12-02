import type { Scheme } from "./types";

// Simple, transparent natural-language search: stop-word removal, light stemming and
// a synonym table. No external service needed, and it works on slow connections.

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "of", "to", "in", "on", "and", "or", "with", "me", "my", "i", "am", "is",
  "are", "can", "get", "any", "what", "which", "want", "need", "looking", "find", "scheme", "schemes",
  "government", "govt", "available", "help", "from", "who", "that", "about",
]);

const SYNONYMS: Record<string, string[]> = {
  college: ["undergraduate", "university", "student", "education"],
  students: ["student", "education"],
  student: ["education", "scholarship"],
  school: ["student", "education"],
  farmer: ["agriculture", "kisan", "crop", "farm"],
  farmers: ["agriculture", "kisan", "crop", "farm"],
  farming: ["agriculture", "kisan", "farm"],
  agriculture: ["farmer", "kisan", "crop"],
  senior: ["elderly", "old age", "pension"],
  seniors: ["elderly", "old age", "pension"],
  elderly: ["senior", "old age", "pension"],
  old: ["senior", "elderly"],
  solar: ["rooftop", "energy", "electricity"],
  housing: ["house", "home", "awas"],
  house: ["housing", "home", "awas"],
  home: ["housing", "house", "awas"],
  loan: ["credit", "mudra", "finance"],
  business: ["entrepreneur", "enterprise", "startup", "msme"],
  small: ["micro"],
  women: ["woman", "female", "girl", "ladki"],
  woman: ["women", "female", "girl"],
  girl: ["women", "female"],
  disabled: ["disability", "divyang"],
  disability: ["divyang", "disabled"],
  health: ["healthcare", "hospital", "insurance", "ayushman"],
  hospital: ["health", "ayushman", "treatment"],
  job: ["employment", "work", "skill"],
  jobs: ["employment", "work", "skill"],
  unemployed: ["employment", "skill", "job"],
  training: ["skill", "course"],
  money: ["cash", "financial", "income support"],
  insurance: ["cover", "bima"],
};

function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP_WORDS.has(t))
    .map(stem);
}

const haystackCache = new WeakMap<Scheme, { name: string; keywords: string; text: string }>();

function haystack(s: Scheme) {
  let h = haystackCache.get(s);
  if (!h) {
    h = {
      name: s.name.toLowerCase(),
      keywords: [...s.keywords, s.category, s.subcategory ?? "", ...s.beneficiaryCategories, s.state ?? ""]
        .join(" ")
        .toLowerCase(),
      text: [s.description, s.department, s.benefits.join(" "), s.benefitAmount, s.benefitType, s.organisation]
        .join(" ")
        .toLowerCase(),
    };
    haystackCache.set(s, h);
  }
  return h;
}

function scoreToken(token: string, h: ReturnType<typeof haystack>): number {
  const variants = [token, ...(SYNONYMS[token] ?? [])];
  let best = 0;
  variants.forEach((v, i) => {
    const weight = i === 0 ? 1 : 0.6; // exact words count more than synonyms
    if (h.name.includes(v)) best = Math.max(best, 5 * weight);
    else if (h.keywords.includes(v)) best = Math.max(best, 3 * weight);
    else if (h.text.includes(v)) best = Math.max(best, 1 * weight);
  });
  return best;
}

/** Returns schemes matching the query, best first. An empty query returns everything unchanged. */
export function searchSchemes(schemes: Scheme[], query: string): Scheme[] {
  const tokens = tokenize(query);
  if (!tokens.length) return schemes;
  const scored = schemes
    .map((scheme) => {
      const h = haystack(scheme);
      const scores = tokens.map((t) => scoreToken(t, h));
      const hits = scores.filter((s) => s > 0).length;
      return { scheme, total: scores.reduce((a, b) => a + b, 0), hits };
    })
    .filter((r) => r.hits / tokens.length >= 0.5);
  scored.sort((a, b) => b.total - a.total);
  return scored.map((r) => r.scheme);
}
