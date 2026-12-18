import { and, asc, eq } from "drizzle-orm";
import { mediaPartners, type InsertMediaPartner } from "../drizzle/schema";
import { getDb } from "./db";

export async function listMediaPartners(eventId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.select().from(mediaPartners)
    .where(eq(mediaPartners.eventId, eventId))
    .orderBy(asc(mediaPartners.serial), asc(mediaPartners.createdAt));
}

export async function createMediaPartner(input: InsertMediaPartner) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(mediaPartners).values(input);
  const rows = await db.select().from(mediaPartners)
    .where(and(eq(mediaPartners.id, input.id), eq(mediaPartners.eventId, input.eventId)))
    .limit(1);
  return rows[0];
}

export async function updateMediaPartner(id: string, eventId: string, input: Omit<InsertMediaPartner, "id" | "eventId">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(mediaPartners).set(input)
    .where(and(eq(mediaPartners.id, id), eq(mediaPartners.eventId, eventId)));
  const rows = await db.select().from(mediaPartners)
    .where(and(eq(mediaPartners.id, id), eq(mediaPartners.eventId, eventId)))
    .limit(1);
  return rows[0];
}

export async function deleteMediaPartner(id: string, eventId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(mediaPartners)
    .where(and(eq(mediaPartners.id, id), eq(mediaPartners.eventId, eventId)));
}
