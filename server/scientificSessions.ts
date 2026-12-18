import { and, asc, eq } from "drizzle-orm";
import { scientificSessions, type InsertScientificSession } from "../drizzle/schema";
import { getDb } from "./db";

export async function listScientificSessions(eventId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.select().from(scientificSessions)
    .where(eq(scientificSessions.eventId, eventId))
    .orderBy(asc(scientificSessions.serial), asc(scientificSessions.createdAt));
}

export async function createScientificSession(input: InsertScientificSession) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(scientificSessions).values(input);
  const rows = await db.select().from(scientificSessions).where(and(eq(scientificSessions.id, input.id), eq(scientificSessions.eventId, input.eventId))).limit(1);
  return rows[0];
}

export async function updateScientificSession(id: string, eventId: string, input: Omit<InsertScientificSession, "id" | "eventId">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(scientificSessions).set(input).where(and(eq(scientificSessions.id, id), eq(scientificSessions.eventId, eventId)));
  const rows = await db.select().from(scientificSessions).where(and(eq(scientificSessions.id, id), eq(scientificSessions.eventId, eventId))).limit(1);
  return rows[0];
}

export async function deleteScientificSession(id: string, eventId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(scientificSessions).where(and(eq(scientificSessions.id, id), eq(scientificSessions.eventId, eventId)));
}
