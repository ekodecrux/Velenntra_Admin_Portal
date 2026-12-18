import "dotenv/config";
import express from "express";
import { createServer } from "http";
import fs from "fs";
import path from "path";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { deleteAppState, deleteEventById, getEventById, listAppState, listEvents, resolveEventBySubdomain, upsertAppState, upsertEvent, type EventRecord } from "../state";
import { createScientificSession, deleteScientificSession, listScientificSessions, updateScientificSession } from "../scientificSessions";
import { createMediaPartner, deleteMediaPartner, listMediaPartners, updateMediaPartner } from "../mediaPartners";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function setEventApiHeaders(res: express.Response) {
  res.set("Access-Control-Allow-Origin", process.env.EVENTS_PUBLIC_ORIGIN || "*");
  res.set("Vary", "Origin");
  res.set("Cache-Control", "no-store");
}

function parseScientificSessionDetails(value: string) {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  
  app.get("/api/state", async (req, res) => {
    try {
      const requestedEventId = typeof req.query.eventId === "string" ? req.query.eventId.trim() : "";
      const rows = requestedEventId === "all"
        ? await listAppState()
        : requestedEventId
        // Event rows must win over the global template for the same key.
        ? [...await listAppState(requestedEventId), ...await listAppState("global")].filter((row, index, all) => all.findIndex(candidate => candidate.storageKey === row.storageKey) === index)
        : await listAppState("global");
      res.set("Cache-Control", "no-store").json({ rows });
    } catch (error) {
      console.error("[State] Failed to list state:", error);
      res.status(500).json({ error: "Unable to load application state" });
    }
  });
  app.put("/api/state", async (req, res) => {
    try {
      const { storageKey, eventId, value } = req.body ?? {};
      if (typeof storageKey !== "string" || typeof eventId !== "string" || typeof value !== "string") {
        return res.status(400).json({ error: "storageKey, eventId, and value are required" });
      }
      await upsertAppState({ storageKey, eventId, value });
      return res.status(204).end();
    } catch (error) {
      console.error("[State] Failed to save state:", error);
      return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to save application state" });
    }
  });
  app.delete("/api/state", async (req, res) => {
    try {
      const storageKey = typeof req.body?.storageKey === "string" ? req.body.storageKey : "";
      if (!storageKey) return res.status(400).json({ error: "storageKey is required" });
      await deleteAppState(storageKey);
      return res.status(204).end();
    } catch (error) {
      console.error("[State] Failed to delete state:", error);
      return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to delete application state" });
    }
  });
  app.get("/api/scientific-sessions", async (req, res) => {
    try {
      const eventId = typeof req.query.eventId === "string" ? req.query.eventId.trim() : "";
      if (!eventId) return res.status(400).json({ error: "eventId is required" });
      const sessions = await listScientificSessions(eventId);
      res.set("Cache-Control", "no-store").json({ sessions: sessions.map(session => ({ ...session, details: parseScientificSessionDetails(session.details) })) });
    } catch (error) {
      console.error("[Scientific Sessions] Failed to list sessions:", error);
      res.status(500).json({ error: "Unable to load Scientific Sessions" });
    }
  });
  app.post("/api/scientific-sessions", async (req, res) => {
    try {
      const body = req.body ?? {};
      const eventId = typeof body.eventId === "string" ? body.eventId.trim() : "";
      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (!eventId || !title) return res.status(400).json({ error: "eventId and title are required" });
      const session = await createScientificSession({
        id: crypto.randomUUID(), eventId, serial: Number(body.serial) || 1, title,
        status: typeof body.status === "string" ? body.status : "Active",
        meta: typeof body.meta === "string" ? body.meta : "Just now",
        note: typeof body.note === "string" ? body.note : "Created in this employee workspace",
        details: JSON.stringify(body.details && typeof body.details === "object" ? body.details : {}),
      });
      return res.status(201).json({ session: session ? { ...session, details: parseScientificSessionDetails(session.details) } : null });
    } catch (error) {
      console.error("[Scientific Sessions] Failed to create session:", error);
      return res.status(500).json({ error: "Unable to save Scientific Session" });
    }
  });
  app.put("/api/scientific-sessions/:id", async (req, res) => {
    try {
      const body = req.body ?? {};
      const eventId = typeof body.eventId === "string" ? body.eventId.trim() : "";
      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (!eventId || !title) return res.status(400).json({ error: "eventId and title are required" });
      const session = await updateScientificSession(String(req.params.id), eventId, {
        serial: Number(body.serial) || 1, title,
        status: typeof body.status === "string" ? body.status : "Active",
        meta: typeof body.meta === "string" ? body.meta : "Just now",
        note: typeof body.note === "string" ? body.note : "Created in this employee workspace",
        details: JSON.stringify(body.details && typeof body.details === "object" ? body.details : {}),
      });
      return session ? res.json({ session: { ...session, details: parseScientificSessionDetails(session.details) } }) : res.status(404).json({ error: "Scientific Session not found" });
    } catch (error) {
      console.error("[Scientific Sessions] Failed to update session:", error);
      return res.status(500).json({ error: "Unable to update Scientific Session" });
    }
  });
  app.delete("/api/scientific-sessions/:id", async (req, res) => {
    try {
      const eventId = typeof req.query.eventId === "string" ? req.query.eventId.trim() : "";
      if (!eventId) return res.status(400).json({ error: "eventId is required" });
      await deleteScientificSession(String(req.params.id), eventId);
      return res.status(204).end();
    } catch (error) {
      console.error("[Scientific Sessions] Failed to delete session:", error);
      return res.status(500).json({ error: "Unable to delete Scientific Session" });
    }
  });
  app.get("/api/media-partners", async (req, res) => {
    try {
      const eventId = typeof req.query.eventId === "string" ? req.query.eventId.trim() : "";
      if (!eventId) return res.status(400).json({ error: "eventId is required" });
      const partners = await listMediaPartners(eventId);
      return res.set("Cache-Control", "no-store").json({ partners });
    } catch (error) {
      console.error("[Media Partners] Failed to list media partners:", error);
      return res.status(500).json({ error: "Unable to load Media Partners" });
    }
  });
  app.post("/api/media-partners", async (req, res) => {
    try {
      const body = req.body ?? {};
      const eventId = typeof body.eventId === "string" ? body.eventId.trim() : "";
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const logoUrl = typeof body.logoUrl === "string" ? body.logoUrl : "";
      if (!eventId || !name || !logoUrl) return res.status(400).json({ error: "eventId, name, and logoUrl are required" });
      const partner = await createMediaPartner({
        id: crypto.randomUUID(), eventId, serial: Number(body.serial) || 1, name, logoUrl,
        websiteUrl: typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : "",
        status: typeof body.status === "string" ? body.status : "Published",
      });
      return res.status(201).json({ partner });
    } catch (error) {
      console.error("[Media Partners] Failed to create media partner:", error);
      return res.status(500).json({ error: "Unable to save Media Partner" });
    }
  });
  app.put("/api/media-partners/:id", async (req, res) => {
    try {
      const body = req.body ?? {};
      const eventId = typeof body.eventId === "string" ? body.eventId.trim() : "";
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const logoUrl = typeof body.logoUrl === "string" ? body.logoUrl : "";
      if (!eventId || !name || !logoUrl) return res.status(400).json({ error: "eventId, name, and logoUrl are required" });
      const partner = await updateMediaPartner(String(req.params.id), eventId, {
        serial: Number(body.serial) || 1, name, logoUrl,
        websiteUrl: typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : "",
        status: typeof body.status === "string" ? body.status : "Published",
      });
      return partner ? res.json({ partner }) : res.status(404).json({ error: "Media Partner not found" });
    } catch (error) {
      console.error("[Media Partners] Failed to update media partner:", error);
      return res.status(500).json({ error: "Unable to update Media Partner" });
    }
  });
  app.delete("/api/media-partners/:id", async (req, res) => {
    try {
      const eventId = typeof req.query.eventId === "string" ? req.query.eventId.trim() : "";
      if (!eventId) return res.status(400).json({ error: "eventId is required" });
      await deleteMediaPartner(String(req.params.id), eventId);
      return res.status(204).end();
    } catch (error) {
      console.error("[Media Partners] Failed to delete media partner:", error);
      return res.status(500).json({ error: "Unable to delete Media Partner" });
    }
  });
  app.get("/api/events/resolve", async (req, res) => {
    try {
      const subdomain = typeof req.query.subdomain === "string" ? req.query.subdomain : "";
      const event = await resolveEventBySubdomain(subdomain);
      setEventApiHeaders(res);
      return event ? res.json({ event }) : res.status(404).json({ error: "Event not found" });
    } catch (error) {
      console.error("[Events] Failed to resolve event:", error);
      return res.status(500).json({ error: "Unable to resolve event" });
    }
  });
  app.get("/api/events", async (_req, res) => {
    try {
      const events = (await listEvents()).filter(event => event.id !== "event-preview");
      setEventApiHeaders(res);
      return res.json({ events });
    } catch (error) {
      console.error("[Events] Failed to list events:", error);
      return res.status(500).json({ error: "Unable to list events" });
    }
  });
  app.get("/api/events/:eventId", async (req, res) => {
    try {
      const event = await getEventById(String(req.params.eventId || ""));
      setEventApiHeaders(res);
      return event ? res.json({ event }) : res.status(404).json({ error: "Event not found" });
    } catch (error) {
      console.error("[Events] Failed to load event:", error);
      return res.status(500).json({ error: "Unable to load event" });
    }
  });
  app.post("/api/events", async (req, res) => {
    try {
      const body = req.body ?? {};
      const event = { ...body, id: String(body.id || `event-${Date.now()}`) } as EventRecord;
      const saved = await upsertEvent(event);
      return res.status(201).json({ event: saved });
    } catch (error) {
      console.error("[Events] Failed to create event:", error);
      return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to create event" });
    }
  });
  app.put("/api/events/:eventId", async (req, res) => {
    try {
      const body = req.body ?? {};
      const event = { ...body, id: String(req.params.eventId || "") } as EventRecord;
      const saved = await upsertEvent(event);
      return res.json({ event: saved });
    } catch (error) {
      console.error("[Events] Failed to update event:", error);
      return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to update event" });
    }
  });
  app.delete("/api/events/:eventId", async (req, res) => {
    try {
      await deleteEventById(String(req.params.eventId || ""));
      return res.status(204).end();
    } catch (error) {
      console.error("[Events] Failed to delete event:", error);
      return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to delete event" });
    }
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  app.use(async (req, res, next) => {
    const hostname = String(req.hostname || "").toLowerCase();
    const baseDomain = String(process.env.EVENT_BASE_DOMAIN || "velentraconferences.com").toLowerCase();
    const isEventHost = hostname.endsWith(`.${baseDomain}`) && hostname !== `www.${baseDomain}`;
    if (!isEventHost || req.path.startsWith("/api/") || req.path.startsWith("/event-site/") || path.extname(req.path)) return next();
    const subdomain = hostname.slice(0, -(`.${baseDomain}`).length).split(".").at(-1) || "";
    const event = await resolveEventBySubdomain(subdomain);
    if (!event || !event.id) return res.status(404).send("Event website not found");
    const eventSiteRoot = process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "client", "public", "event-site")
      : path.resolve(import.meta.dirname, "public", "event-site");
    const cleanRoute = req.path.replace(/^\/+|\/+$/g, "");
    const mirroredPage = cleanRoute ? path.join(eventSiteRoot, "mirror", cleanRoute, "index.html") : path.join(eventSiteRoot, "index.html");
    const eventSitePath = cleanRoute && fs.existsSync(mirroredPage) ? mirroredPage : path.join(eventSiteRoot, "index.html");
    const html = await fs.promises.readFile(eventSitePath, "utf8");
    const injected = html.replace("</head>", `<script>window.__VELENTRA_EVENT_ID__=${JSON.stringify(String(event.id))};window.__VELENTRA_EVENT_HOST__=${JSON.stringify(hostname)};</script></head>`);
    return res.status(200).type("html").send(injected);
  });
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
