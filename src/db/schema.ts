
import { pgTable, text, jsonb, timestamp, index } from "drizzle-orm/pg-core";
import type { Scheme } from "@/lib/types";

export const schemes = pgTable(
  "schemes",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),

    level: text("level").notNull(),
    state: text("state"),
    category: text("category"),

    dataStatus: text("data_status")
      .$type<Scheme["dataStatus"]>()
      .notNull(),

    schemeData: jsonb("scheme_data")
      .$type<Scheme>()
      .notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow().notNull(),
  },
  (table) => [
    index("schemes_level_idx").on(table.level),
    index("schemes_state_idx").on(table.state),
    index("schemes_category_idx").on(table.category),
    index("schemes_data_status_idx").on(table.dataStatus),
  ],
);
