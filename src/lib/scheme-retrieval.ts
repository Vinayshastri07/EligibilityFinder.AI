
import { db } from "@/db";
import { schemes } from "@/db/schema";
import { searchSchemes } from "@/lib/search";
import type { Scheme } from "@/lib/types";

export async function retrieveRelevantSchemes(query: string) {
  // Fetch scheme records from PostgreSQL.
  const rows = await db
    .select({
      scheme: schemes.schemeData,
    })
    .from(schemes);

  const allSchemes: Scheme[] = rows.map((row) => row.scheme);

  // Rank schemes using our existing natural-language search engine.
  const matches = searchSchemes(allSchemes, query);

  // Keep only the five most relevant results.
  const relevantSchemes = matches.slice(0, 5);

  return {
    totalStored: allSchemes.length,
    totalVerified: allSchemes.filter(
      (scheme) => scheme.dataStatus === "verified",
    ).length,
    matches: relevantSchemes,
  };
}
