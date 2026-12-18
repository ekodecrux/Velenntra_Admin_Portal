import { index, int, longtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Durable cache for the existing event-scoped portal model. The client keeps
 * using its established storage keys, while this table makes those records
 * available to every browser and to public event subdomains.
 */
export const appState = mysqlTable("app_state", {
  storageKey: varchar("storageKey", { length: 191 }).primaryKey(),
  eventId: varchar("eventId", { length: 128 }).notNull().default("global"),
  value: longtext("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  eventIdIndex: index("app_state_event_id_idx").on(table.eventId),
}));

export type AppState = typeof appState.$inferSelect;
export type InsertAppState = typeof appState.$inferInsert;

export const scientificSessions = mysqlTable("scientific_sessions", {
  id: varchar("id", { length: 128 }).primaryKey(),
  eventId: varchar("eventId", { length: 128 }).notNull(),
  serial: int("serial").notNull().default(1),
  title: varchar("title", { length: 500 }).notNull(),
  status: varchar("status", { length: 64 }).notNull().default("Active"),
  meta: varchar("meta", { length: 255 }).notNull().default(""),
  note: text("note").notNull(),
  details: longtext("details").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  eventIdIndex: index("scientific_sessions_event_id_idx").on(table.eventId),
}));

export type ScientificSession = typeof scientificSessions.$inferSelect;
export type InsertScientificSession = typeof scientificSessions.$inferInsert;

export const mediaPartners = mysqlTable("media_partners", {
  id: varchar("id", { length: 128 }).primaryKey(),
  eventId: varchar("eventId", { length: 128 }).notNull(),
  serial: int("serial").notNull().default(1),
  name: varchar("name", { length: 500 }).notNull(),
  logoUrl: longtext("logoUrl").notNull(),
  websiteUrl: varchar("websiteUrl", { length: 2000 }).notNull().default(""),
  status: varchar("status", { length: 64 }).notNull().default("Published"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  eventIdIndex: index("media_partners_event_id_idx").on(table.eventId),
}));

export type MediaPartner = typeof mediaPartners.$inferSelect;
export type InsertMediaPartner = typeof mediaPartners.$inferInsert;
