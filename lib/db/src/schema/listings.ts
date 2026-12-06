import { index, jsonb, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const rentalListingsTable = pgTable(
  "rental_listings",
  {
    id: varchar("id", { length: 80 }).primaryKey(),
    ownerId: varchar("owner_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 20 }).notNull(),
    listing: jsonb("listing").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index("rental_listings_status_updated_idx").on(table.status, table.updatedAt),
    index("rental_listings_owner_updated_idx").on(table.ownerId, table.updatedAt),
  ],
);

export type RentalListingRow = typeof rentalListingsTable.$inferSelect;
