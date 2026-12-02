import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { eq } from "drizzle-orm";
import { centralSchemes } from "../src/data/schemes-central";

async function main() {
  let pool: import("pg").Pool | undefined;

  try {
    const { db, pool: databasePool } = await import("../src/db");
    const { schemes } = await import("../src/db/schema");

    pool = databasePool;

    const pmKisan = centralSchemes.find(
      (scheme) => scheme.id === "c-pm-kisan"
    );

    if (!pmKisan) {
      throw new Error("PM-KISAN record not found");
    }

    const result = await db
      .update(schemes)
      .set({
        slug: pmKisan.slug,
        name: pmKisan.name,
        level: pmKisan.level,
        state: pmKisan.state ?? null,
        category: pmKisan.category ?? null,
        dataStatus: pmKisan.dataStatus,
        schemeData: pmKisan,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schemes.id, pmKisan.id))
      .returning({
        id: schemes.id,
        name: schemes.name,
        dataStatus: schemes.dataStatus,
      });

    if (result.length === 0) {
      throw new Error("PM-KISAN record does not exist in Neon");
    }

    console.log("PM-KISAN updated successfully:");
    console.log(result);
  } finally {
    if (pool) await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});