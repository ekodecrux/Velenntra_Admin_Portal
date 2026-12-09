"use client";

import { useEffect, useState } from "react";

type EventRecord = {
  id: string;
  title: string;
  startDate?: string;
  endDate?: string;
  venue?: string;
  eventStatus?: string;
  subdomain?: string;
  domain?: string;
  websiteStatus?: string;
  imageDataUrl?: string;
  imageUrl?: string;
  imagePath?: string;
};

type PortfolioGalleryProps = {
  layout?: "grid" | "list";
  /** Set this to the admin API origin when the public website is hosted separately. */
  apiBaseUrl?: string;
};

function eventsEndpoint(apiBaseUrl?: string) {
  const configuredOrigin = apiBaseUrl ?? process.env.NEXT_PUBLIC_EVENTS_API_URL ?? "https://velentraconferences.com";
  return configuredOrigin
    ? `${configuredOrigin.replace(/\/$/, "")}/api/events`
    : "/api/events";
}

function imageSource(event: EventRecord, apiBaseUrl?: string) {
  if (event.imageDataUrl) return event.imageDataUrl;
  if (event.imageUrl) return event.imageUrl;
  if (!event.imagePath) return "";
  if (/^https?:\/\//i.test(event.imagePath)) return event.imagePath;
  const configuredOrigin = apiBaseUrl ?? process.env.NEXT_PUBLIC_EVENTS_API_URL ?? "https://velentraconferences.com";
  return configuredOrigin
    ? `${configuredOrigin.replace(/\/$/, "")}/${event.imagePath.replace(/^\//, "")}`
    : event.imagePath;
}

function eventWebsiteUrl(event: EventRecord) {
  if (!event.subdomain || !event.domain) return "#";
  return `https://${event.subdomain}.${event.domain}`;
}

function formatEventDate(value?: string) {
  if (!value || value === "—") return "";
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
}

export default function PortfolioGallery({ layout = "grid", apiBaseUrl }: PortfolioGalleryProps) {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(eventsEndpoint(apiBaseUrl), {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Unable to load conferences");
        const payload = (await response.json()) as { events?: EventRecord[] } | EventRecord[];
        const records = Array.isArray(payload) ? payload : payload.events ?? [];
        setEvents(records.filter(event => event.id && event.title && event.id !== "event-preview"));
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === "AbortError") return;
        setError("Past conferences are temporarily unavailable.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadEvents();
    return () => controller.abort();
  }, [apiBaseUrl]);

  return (
    <section className="portfolio section-pad" id="portfolio" aria-labelledby="past-conferences-heading">
      <div className="page-width">
        <div className="section-heading" style={{ display: "flex", justifyContent: "center", margin: "0 auto 32px" }}>
          <h2 id="past-conferences-heading">Past Conferences</h2>
        </div>

        {loading ? <p role="status">Loading past conferences…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && events.length === 0 ? <p>No past conferences have been published yet.</p> : null}

        {!loading && !error && events.length > 0 ? (
          <div className={`portfolio-grid${layout === "list" ? " portfolio-grid--list" : ""}`}>
            {events.map(event => {
              const image = imageSource(event, apiBaseUrl);
              const href = eventWebsiteUrl(event);
              return (
                <article className="portfolio-card" key={event.id}>
                  <div className="portfolio-card__image">
                    {image ? <img src={image} alt={`${event.title} conference`} loading="lazy" /> : <span>Image not uploaded</span>}
                  </div>
                  <div className="portfolio-card__body">
                    <span className="portfolio-card__kicker">PAST CONFERENCE</span>
                    <h3>{event.title}</h3>
                    {event.startDate || event.endDate ? (
                      <p className="portfolio-card__dates">
                        {event.startDate ? <><strong>Start:</strong> {formatEventDate(event.startDate)}</> : null}
                        {event.startDate && event.endDate ? <br /> : null}
                        {event.endDate ? <><strong>End:</strong> {formatEventDate(event.endDate)}</> : null}
                      </p>
                    ) : null}
                    {event.venue ? <p>{event.venue}</p> : null}
                    {href !== "#" ? <a className="button button--small" href={href} target="_blank" rel="noopener noreferrer">Visit</a> : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
