
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { centralSchemes } from "../src/data/schemes-central";
import {
  stateSchemes,
  nonGovernmentSchemes,
} from "../src/data/schemes-other";

async function main() {
  let pool: import("pg").Pool | undefined;

  try {
    // Load database modules only after environment variables are loaded.
    const { db, pool: databasePool } = await import("../src/db");
    const { schemes: schemesTable } = await import("../src/db/schema");

    pool = databasePool;

    const allSchemes = [
      ...centralSchemes,
      ...stateSchemes,
      ...nonGovernmentSchemes,
    ];

    console.log("Starting scheme import...");

    const existing = await db
      .select({ id: schemesTable.id })
      .from(schemesTable);

    console.log("Existing database records:", existing.length);

    const records = allSchemes.map((scheme) => ({
      id: scheme.id,
      slug: scheme.slug,
      name: scheme.name,
      level: scheme.level,
      state: scheme.state ?? null,
      category: scheme.category ?? null,
      dataStatus: scheme.dataStatus,
      schemeData: scheme,
    }));

    const inserted = await db
      .insert(schemesTable)
      .values(records)
      .onConflictDoNothing()
      .returning({ id: schemesTable.id });

    console.log("\n===== IMPORT RESULTS =====");
    console.log("Source records:", allSchemes.length);
    console.log("Successfully inserted:", inserted.length);
    console.log("Skipped:", allSchemes.length - inserted.length);
    console.log("\nImport completed successfully!");
  } catch (error) {
    console.error("Import failed:", error);
    process.exitCode = 1;
  } finally {
    if (pool) {
      await pool.end();
    }
  }
}

main();
