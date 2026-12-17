import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpenText,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Eye,
  FileText,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  Trash2,
  UsersRound,
  UserRound,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { WorkspaceHeader, WorkspaceFooter } from "@/components/WorkspaceChrome";
import WebsiteEditor, { defaultContent } from "@/components/WebsiteEditor";
import { persistServerState } from "@/lib/serverState";

type FeatureKind = "dashboard" | "list" | "form" | "settings";
type Feature = { id: string; label: string; description: string; kind: FeatureKind; icon: LucideIcon; createTarget?: string };
type Section = { label: string; items: Feature[]; direct?: boolean; icon?: LucideIcon };
type FieldSpec = { label: string; type?: "text" | "email" | "url" | "date" | "color" | "select" | "textarea" | "file"; options?: string[]; placeholder?: string };

type Row = { title: string; status: string; meta: string; note: string; details?: Record<string, string> };
type TestimonialRecord = { id: string; name: string; comment: string; image: string; designation: string; status: string; position: string };
type BrochureRecord = { id: string; serial: number; date: string; name: string; email: string; country: string; phone: string; address: string; href: string; isDownload?: boolean };
type AbstractRecord = { id: string; name: string; abstractTitle: string; email: string; country: string; phone: string; category: string; trackName: string; address: string; interested: string; organization: string; date: string };
type SessionRecord = { id: string; serial: number; day: string; date: string; time: string; title: string; venue: string; speaker: string; status: string };
type NavbarSubItem = { id: string; label: string; url: string };
type NavbarItem = { id: string; label: string; url: string; children: NavbarSubItem[] };
type QuickLink = { id: string; label: string; url: string };
type PastConferenceLink = { id: string; label: string; url: string };
type PastConferenceInfoRecord = { id: string; title: string; text: string; imageUrl: string; links: PastConferenceLink[]; status: string };

const defaultNavbarItems: NavbarItem[] = [
  { id: "nav-home", label: "Home", url: "/", children: [] },
  { id: "nav-scientific-sessions", label: "Scientific Sessions", url: "/program/scientific-sessions", children: [] },
  { id: "nav-speakers", label: "Speakers", url: "/speakers", children: [] },
  { id: "nav-program", label: "Program", url: "/program", children: [] },
  { id: "nav-information", label: "Information", url: "/information", children: [] },
  { id: "nav-about", label: "About", url: "/about", children: [] },
  { id: "nav-contact", label: "Contact", url: "/contact", children: [] },
  { id: "nav-register", label: "Register", url: "/register", children: [] },
];
const defaultQuickLinks: QuickLink[] = [
  { id: "quick-brochure", label: "Conference Brochure", url: "/information/conference-brochure" },
  { id: "quick-abstract", label: "Submit Abstract", url: "/submit-abstract" },
  { id: "quick-register", label: "Registration", url: "/register" },
];
const defaultPastConferenceInfo: PastConferenceInfoRecord[] = [
  { id: "past-conference-2026", title: "Biofuels 2026", text: "Magnus Group successfully concluded the 3rd Edition of Global Conference on Biofuels and Bioenergy, held September 17-19, 2026, in Rome, Italy and Online as a Hybrid Event.", imageUrl: "/event-site/uploads/gallery/biofuels-2025-valencia-spain.jpg", links: [{ id: "past-program-2026", label: "Access the Biofuels 2026 Final Program", url: "/event-site/uploads/pdfs/final-program-biofuels-2026.pdf" }, { id: "past-gallery-2026", label: "View the Biofuels 2026 Gallery", url: "/event-site/gallery/biofuels-2026-rome-italy" }], status: "Published" },
];
const legacyNavbarItems = (value: unknown): NavbarItem[] => {
  if (Array.isArray(value)) return value.map((item, index) => ({
    id: String(item?.id || `nav-${Date.now()}-${index}`),
    label: String(item?.label || "Untitled menu"),
    url: String(item?.url || "#"),
    children: Array.isArray(item?.children) ? (item.children as Array<Record<string, unknown>>).map((child, childIndex) => ({ id: String(child.id || `sub-${Date.now()}-${index}-${childIndex}`), label: String(child.label || "Untitled sub menu"), url: String(child.url || "#") })) : [],
  }));
  const labels = String(value || "").split(/[,\n|]+/).map(label => label.trim()).filter(Boolean);
  return (labels.length ? labels : defaultNavbarItems.map(item => item.label)).map((label, index) => ({ ...defaultNavbarItems[index] ?? { id: `nav-${Date.now()}-${index}`, url: "#", children: [] }, label }));
};
const normalizeQuickLinks = (value: unknown): QuickLink[] => Array.isArray(value)
  ? value.map((item, index) => ({ id: String(item?.id || `quick-${Date.now()}-${index}`), label: String(item?.label || "Untitled link"), url: String(item?.url || "#") }))
  : defaultQuickLinks;
const normalizePastConferenceInfo = (value: unknown): PastConferenceInfoRecord[] => {
  if (!Array.isArray(value)) return defaultPastConferenceInfo;
  return value.map((item, index) => ({
    id: String(item?.id || `past-conference-${Date.now()}-${index}`),
    title: String(item?.title || `Past Conference ${index + 1}`),
    text: String(item?.text || item?.body || ""),
    imageUrl: String(item?.imageUrl || ""),
    links: Array.isArray(item?.links) ? (item.links as Array<Record<string, unknown>>).map((link, linkIndex) => ({ id: String(link.id || `past-link-${Date.now()}-${index}-${linkIndex}`), label: String(link.label || "Link"), url: String(link.url || "#") })) : [],
    status: String(item?.status || "Published"),
  }));
};
const sessionDateToInput = (value: string) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
};
const sessionDateToDisplay = (value: string) => {
  if (!value) return "";
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString("en-US", { month: "long", day: "2-digit", year: "numeric" });
};
const sessionStartMinutes = (value: string) => {
  const match = value.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return Number.POSITIVE_INFINITY;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (match[3]) { const period = match[3].toUpperCase(); if (period === "PM" && hour < 12) hour += 12; if (period === "AM" && hour === 12) hour = 0; }
  return hour * 60 + minute;
};
type GalleryRecord = { id: string; serial: number; eventSlug?: string; eventTitle?: string; title: string; image: string; url: string; source?: string; status: string };
type VideoReviewRecord = { id: string; serial: number; eventSlug?: string; eventTitle?: string; title: string; reviewer: string; videoUrl: string; posterImage: string; description: string; status: string };
const gallerySlug = (title: string) => title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "past-conference-gallery";
const galleryUrlFromTitle = (title: string) => `/event-site/gallery/${gallerySlug(title)}`;
const scientificSessionUrlFromTitle = (title: string) => `/program/scientific-sessions/${gallerySlug(title)}`;
const videoReviewStorageKey = (eventId: string) => `velentra-video-reviews-${eventId || "global"}`;
const existingVideoReviews = (eventId: string, eventTitle: string): VideoReviewRecord[] => [
  { id: "video-review-FAGl95QLdgQ", serial: 1, eventSlug: eventId || "global", eventTitle: eventTitle || "Imported event website", title: "Biofuels 2025 | Conference Highlights", reviewer: "Conference highlights", videoUrl: "https://www.youtube.com/watch?v=FAGl95QLdgQ", posterImage: "/event-site/uploads/reviews/FAGl95QLdgQ.jpg", description: "Biofuels 2025 conference highlights", status: "Published" },
  { id: "video-review-rDB4L_hq3lo", serial: 2, eventSlug: eventId || "global", eventTitle: eventTitle || "Imported event website", title: "Magnus Group Conferences Reviews", reviewer: "Conference attendee review", videoUrl: "https://www.youtube.com/watch?v=rDB4L_hq3lo", posterImage: "/event-site/uploads/reviews/rDB4L_hq3lo.jpg", description: "A review from Magnus Group Conferences", status: "Published" },
  { id: "video-review-EWYfx4s1AKU", serial: 3, eventSlug: eventId || "global", eventTitle: eventTitle || "Imported event website", title: "Catalysis Conference 2018 | Rome, Italy", reviewer: "Conference participant", videoUrl: "https://www.youtube.com/watch?v=EWYfx4s1AKU", posterImage: "/event-site/uploads/reviews/EWYfx4s1AKU.jpg", description: "Catalysis Conference 2018 review", status: "Published" },
];
const readWebsiteVideoReview = (eventId: string, eventTitle: string): VideoReviewRecord | null => {
  try {
    const raw = localStorage.getItem(`velentra-section-content-${eventId || "global"}`) ?? sessionStorage.getItem(`velentra-section-content-${eventId || "global"}`);
    const content = raw ? JSON.parse(raw)["video-testimonials"] : null;
    if (!content?.videoUrl) return null;
    return { id: `website-video-review-${eventId || "global"}`, serial: 99, eventSlug: eventId || "global", eventTitle: eventTitle || "Imported event website", title: content.title || "Past Conference Video Review", reviewer: "Website video testimonial", videoUrl: content.videoUrl, posterImage: content.imageUrl || "", description: content.body || "", status: content.status || "Published" };
  } catch { return null; }
};
const mergeWebsiteVideoReview = (rows: VideoReviewRecord[], eventId: string, eventTitle: string) => {
  const websiteRow = readWebsiteVideoReview(eventId, eventTitle);
  if (!websiteRow || rows.some(row => row.videoUrl === websiteRow.videoUrl || row.id === websiteRow.id)) return rows;
  return [...rows, { ...websiteRow, serial: rows.length + 1 }];
};
const readEventRows = <T,>(name: string, eventId: string): T[] => { try { return JSON.parse(localStorage.getItem(`velentra-${name}-${eventId || "global"}`) || sessionStorage.getItem(`velentra-${name}-${eventId || "global"}`) || "[]") as T[]; } catch { return []; } };
const defaultSessions: SessionRecord[] = [
  { id: "session-1", serial: 1, day: "Day 1", date: "September 09, 2027", time: "08:00–09:00", title: "Registration", venue: "Main Hall", speaker: "Conference Team", status: "Published" },
  { id: "session-2", serial: 2, day: "Day 1", date: "September 09, 2027", time: "09:00–09:30", title: "Opening Ceremony and Introduction", venue: "Main Hall", speaker: "Organizing Committee", status: "Published" },
  { id: "session-3", serial: 3, day: "Day 1", date: "September 09, 2027", time: "09:30–10:30", title: "Keynote Session I", venue: "Main Hall", speaker: "Keynote Speaker", status: "Published" },
  { id: "session-4", serial: 4, day: "Day 1", date: "September 09, 2027", time: "13:30–15:00", title: "Break Out Session I", venue: "Room A", speaker: "Session Speakers", status: "Published" },
  { id: "session-5", serial: 5, day: "Day 2", date: "September 10, 2027", time: "09:00–10:30", title: "Keynote Session III", venue: "Main Hall", speaker: "Keynote Speaker", status: "Published" },
  { id: "session-6", serial: 6, day: "Day 2", date: "September 10, 2027", time: "13:30–15:00", title: "Poster Presentations", venue: "Exhibition Hall", speaker: "Poster Presenters", status: "Published" },
  { id: "session-7", serial: 7, day: "Day 3", date: "September 11, 2027", time: "09:00–10:30", title: "Closing Keynote and Future Directions", venue: "Main Hall", speaker: "Conference Team", status: "Published" },
];
const defaultGallery: GalleryRecord[] = [
  { id: "gallery-0", serial: 1, eventSlug: "biofuels-2026-rome-italy", title: "Biofuels 2026 | Rome, Italy", image: "/event-site/uploads/gallery/biofuels-2026-rome-italy.jpg", url: "/gallery/biofuels-2026-rome-italy", status: "Published" },
  { id: "gallery-1", serial: 2, eventSlug: "biofuels-2025-valencia-spain", title: "Biofuels 2025 | Valencia, Spain", image: "/event-site/uploads/gallery/biofuels-2025-valencia-spain.jpg", url: "/gallery/biofuels-2025-valencia-spain", status: "Published" },
  { id: "gallery-2", serial: 3, eventSlug: "oil-and-gas-conference-2024-rome-italy", title: "Oil and Gas Conference 2024 | Rome, Italy", image: "/event-site/uploads/gallery/oil-and-gas-conference-2024-rome-italy1.jpg", url: "/gallery/oil-and-gas-conference-2024-rome-italy", status: "Published" },
  { id: "gallery-3", serial: 4, eventSlug: "catalysis-conference-2017-las-vegas-usa", title: "Catalysis Conference 2017 | Las Vegas, USA", image: "/event-site/uploads/gallery/catalysis-conference-2017-las-vegas-usa.jpg", url: "/gallery/catalysis-conference-2017-las-vegas-usa", status: "Published" },
  { id: "gallery-4", serial: 5, eventSlug: "catalysis-conference-2018-rome-italy", title: "Catalysis Conference 2018 | Rome, Italy", image: "/event-site/uploads/gallery/catalysis-conference-2018-rome-italy.jpg", url: "/gallery/catalysis-conference-2018-rome-italy", status: "Published" },
  { id: "gallery-5", serial: 6, eventSlug: "catalysis-conference-2019-london-uk", title: "Catalysis Conference 2019 | London, UK", image: "/event-site/uploads/gallery/catalysis-conference-2019-london-uk.jpg", url: "/gallery/catalysis-conference-2019-london-uk", status: "Published" },
  { id: "gallery-6", serial: 7, eventSlug: "catalysis-conference-2019-singapore", title: "Catalysis Conference 2019 | Singapore", image: "/event-site/uploads/gallery/catalysis-conference-2019-singapore.jpg", url: "/gallery/catalysis-conference-2019-singapore", status: "Published" },
];
const websiteConfigMenu = [
  { id: "header-section", label: "Header Section", editorId: "header-section" },
  { id: "footer-section", label: "Footer Section", editorId: "footer-section" },
  { id: "theme-settings", label: "Theme Settings", editorId: "theme-settings" },
  { id: "conference-credits", label: "Conference Credits", editorId: "conference-credits" },
];

const item = (id: string, label: string, description: string, icon: LucideIcon, kind: FeatureKind = "list", createTarget?: string): Feature => ({ id, label, description, icon, kind, createTarget });

const sections: Section[] = [
  { label: "Dashboard", direct: true, items: [item("dashboard", "Dashboard", "A live view of the event workspace and current work queues.", LayoutDashboard, "dashboard")] },
  { label: "Email Search", direct: true, items: [item("email-search", "Email Search", "Search conference registration and contact records.", Mail, "form")] },
  { label: "Unsubscribe Emails", direct: true, items: [item("unsubscribe-emails", "Unsubscribe Emails", "Review and manage email opt-out records.", Mail, "form")] },
  { label: "Abstracts", direct: true, items: [item("abstracts", "Abstracts", "Review submitted abstracts and their editorial status.", FileText)] },
  { label: "Brochure Download", direct: true, items: [item("brochures", "Brochure Download", "Track brochure downloads and available materials.", BookOpenText)] },
  {
    label: "Scientific Sessions",
    icon: ClipboardList,
    items: [
      item("scientific-session-list", "Session list", "View and manage scientific sessions published on the event website.", ClipboardList),
      item("add-scientific-session", "Add session", "Add a scientific session to the event website.", Plus, "form"),
    ],
  },
  {
    label: "Speakers | Board Members",
    icon: UsersRound,
    items: [
      item("boardmembers", "All Members", "Manage the event board and member records.", UsersRound),
      item("keynotespeakers", "Keynote Speakers", "Manage keynote speaker profiles.", UsersRound),
      item("renownedspeakers", "Renowned Speakers", "Manage renowned speaker profiles.", UsersRound),
      item("speakers", "Invited Speakers", "Manage invited speaker profiles.", UsersRound),
      item("posterpresenters", "Poster Presenters", "Manage poster presenter submissions.", UsersRound),
      item("organizingcommittee", "Organizing Committee", "Review organizing committee assignments.", UsersRound),
    ],
  },
  { label: "Representatives", direct: true, items: [item("representatives", "Representatives", "Manage company and event representatives.", UsersRound)] },
  {
    label: "Registration Info",
    icon: SlidersHorizontal,
    items: [
      item("registration-dates", "Registration Dates", "Review registration date records.", CalendarDays, "form"),
      item("default-currency", "Default Currency", "Review currency records used throughout registration.", SlidersHorizontal, "form"),
      item("registration-prices", "Registration Prices", "Manage registration tiers and prices.", BarChart3),
      item("accommodation-prices", "Accommodation & Accompanying Prices", "Manage accommodation and companion pricing.", BarChart3, "form"),
      item("registrations", "Registrations", "Review successful and pending registrations.", ClipboardList),
    ],
  },
  {
    label: "Tracks",
    icon: ClipboardList,
    items: [item("tracks", "Tracks", "Manage conference tracks.", ClipboardList), item("subtracks", "Subtracks", "Manage track-level subcategories.", ClipboardList), item("prices", "Prices", "Manage conference pricing records.", BarChart3, "form")],
  },
  {
    label: "Banner/ Media",
    icon: Image,
    items: [item("banner-images", "Banner Images", "Review and manage hero banners for the event website.", Image), item("media-partner", "Media Partner", "Manage media partner records and logos.", Image), item("exhibitors", "Exhibitors", "Manage exhibitor profiles and display details.", UsersRound)],
  },
  {
    label: "Past Conference Gallery",
    icon: Image,
    items: [item("main-gallery", "Main Gallery Cards", "Browse the past-event gallery cards shown on the event website.", Image), item("gallery", "Gallery", "Manage the individual photos inside a selected past-event gallery.", Image)],
  },
  {
    label: "Past Conference Information",
    icon: FileText,
    items: [item("past-conference-info", "Information List", "Manage the title, text, images, and links shown in Past Conference Information.", FileText), item("add-past-conference-info", "Add Information", "Add a Past Conference Information record to the event website.", Plus, "form")],
  },
  {
    label: "Past Conference Video Review",
    icon: Video,
    items: [item("video-review", "Past Conference Video Review", "Manage event-wise past-conference video reviews synchronized to the website.", Video), item("add-video-review", "Add Video Review", "Add a video review to the selected past conference.", Plus, "form")],
  },
  {
    label: "Events",
    icon: CalendarDays,
    items: [item("events-list", "Events List", "Manage event listings and published event details.", CalendarDays), item("add-event", "Add Event", "Create an event for the assigned conference website.", CalendarDays, "form")],
  },
  {
    label: "Conference Schedule",
    icon: CalendarDays,
    items: [
      item("conference-sessions", "Schedule list", "View and manage the event schedule grouped by day and time.", CalendarDays),
      item("add-session", "Add schedule", "Create a session in the conference schedule.", CalendarDays, "form"),
    ],
  },
  { label: "Buttons List", direct: true, items: [item("buttons-list", "Buttons List", "Manage uploaded CTA buttons and linked assets.", SlidersHorizontal, "form")] },
  {
    label: "Testimonials",
    icon: FileText,
    items: [item("testimonials-list", "Testimonials List", "Review and manage all event testimonials.", FileText), item("add-testimonial", "Add Testimonial", "Create a written testimonial for the website.", FileText, "form")],
  },
  { label: "Pages", direct: true, items: [item("pages", "Pages", "Manage the event website's reusable pages.", FileText)] },
  {
    label: "Home Tabs",
    icon: SlidersHorizontal,
    items: [item("home-tabs", "Home Tabs", "Manage content tabs displayed on the homepage.", SlidersHorizontal), item("add-home-tab", "Add New Tab", "Add a new homepage content tab.", Plus, "form")],
  },
  {
    label: "Site Settings",
    icon: Settings2,
    items: [item("header-section", "Header Section", "Edit the event website header content.", Settings2, "form"), item("footer-section", "Footer Section", "Edit the event website footer content.", Settings2, "form"), item("theme-settings", "Theme Settings", "Tune the event website visual theme.", Settings2, "form"), item("conference-credits", "Conference Credits", "Manage attribution and conference credit details.", Settings2, "form")],
  },
];

const supplementalFeatures: Feature[] = [
  item("add-member", "Add Member", "Create a board member or speaker record.", UsersRound, "form"),
  item("add-representative", "Add Representative", "Create a representative record.", UsersRound, "form"),
  item("add-track", "Add Track", "Create a conference track.", ClipboardList, "form"),
  item("add-subtrack", "Add Subtrack", "Create a track subcategory.", ClipboardList, "form"),
  item("add-registration-price", "Add Registration Price", "Create a registration price record.", BarChart3, "form"),
  item("add-banner", "Add Banner", "Upload a banner image record.", Image, "form"),
  item("add-past-conference-info", "Add Past Conference Information", "Create or update past-conference information.", Image, "form"),
  item("add-media-partner", "Add Media Partner", "Create a media partner record.", Image, "form"),
  item("add-exhibitor", "Add Exhibitor", "Create an exhibitor record.", UsersRound, "form"),
  item("add-gallery", "Add Gallery", "Create a gallery record.", Image, "form"),
  item("add-page", "Add Page", "Create a website page.", FileText, "form"),
];

const allFeatures = [...sections.flatMap(section => section.items), ...supplementalFeatures];

const createTargetByFeature: Record<string, string> = {
  boardmembers: "add-member", keynotespeakers: "add-member", renownedspeakers: "add-member", speakers: "add-member", posterpresenters: "add-member", organizingcommittee: "add-member",
  representatives: "add-representative", "scientific-session-list": "add-scientific-session", "past-conference-info": "add-past-conference-info", tracks: "add-track", subtracks: "add-subtrack", "registration-prices": "add-registration-price", "banner-images": "add-banner", "media-partner": "add-media-partner", exhibitors: "add-exhibitor", gallery: "add-gallery", pages: "add-page",
};

const formReturnTargets: Record<string, string> = Object.fromEntries(Object.entries(createTargetByFeature).map(([listId, formId]) => [formId, listId]));

const rowsByFeature: Record<string, Row[]> = {
  abstracts: [
    { title: "Dr. Maya Patel", status: "In review", meta: "10 Nov 2026", note: "View", details: { "Abstract Title": "New approaches in clinical research", Email: "maya.patel@example.com", Country: "India", "Phone No": "+91 98765 43210", Category: "Research", "Track Name": "Healthcare", Address: "Mumbai", Interested: "Yes", Organization: "Aster Labs" } },
    { title: "Dr. Arjun Rao", status: "Approved", meta: "09 Nov 2026", note: "View", details: { "Abstract Title": "Designing accessible conferences", Email: "arjun.rao@example.com", Country: "India", "Phone No": "+91 98765 11111", Category: "Accessibility", "Track Name": "Operations", Address: "Delhi", Interested: "Yes", Organization: "Velentra Group" } },
  ],
  brochures: [{ title: "Velentra 2027 Conference Brochure", status: "Published", meta: "7 downloads", note: "PDF • 4.8 MB" }],
  registrations: [
    { title: "Success registrations", status: "0 records", meta: "Live queue", note: "All confirmed registrations" },
    { title: "Pending registrations", status: "0 records", meta: "Needs review", note: "Registrations awaiting payment" },
  ],
  boardmembers: [{ title: "Editorial board", status: "0 members", meta: "Active", note: "No members added yet" }],
  "events-list": [{ title: "Velentra Annual Conference 2027", status: "In progress", meta: "Oct 14–16, 2027", note: "Main conference website" }],
  "conference-sessions": [{ title: "Opening keynote", status: "Draft", meta: "Day 1 • Main hall", note: "Speaker not assigned" }],
  "scientific-session-list": [
    { title: "Sustainable Aviation Fuels & Green Diesel", status: "Active", meta: "Just now", note: "Explore sustainable aviation fuel pathways.", details: { Link: "/program/scientific-sessions/sustainable-aviation-fuels-green-diesel", Description: "Explore sustainable aviation fuel pathways and green diesel technologies." } },
    { title: "Biofuels: Production & Technologies", status: "Active", meta: "Just now", note: "Production technologies and innovations.", details: { Link: "/program/scientific-sessions/biofuels-production-technologies", Description: "Production technologies and innovations across biofuels." } },
    { title: "Algae-Based Biofuels & Bioproducts", status: "Active", meta: "Just now", note: "Algae-based biofuels and bioproducts.", details: { Link: "/program/scientific-sessions/algae-based-biofuels-bioproducts", Description: "Algae-based biofuels and bioproducts." } },
    { title: "Bioethanol, Biodiesel & Biogas Production Technologies", status: "Active", meta: "Just now", note: "Production technologies.", details: { Link: "/program/scientific-sessions/bioethanol-biodiesel-biogas-production-technologies", Description: "Bioethanol, biodiesel, and biogas production technologies." } },
    { title: "Lignocellulosic Biomass for Biofuel Production", status: "Active", meta: "Just now", note: "Lignocellulosic biomass research.", details: { Link: "/program/scientific-sessions/lignocellulosic-biomass-for-biofuel-production", Description: "Lignocellulosic biomass for biofuel production." } },
    { title: "Biorefineries & Integrated Biomass Processing", status: "Active", meta: "Just now", note: "Integrated biomass processing.", details: { Link: "/program/scientific-sessions/biorefineries-integrated-biomass-processing", Description: "Biorefineries and integrated biomass processing." } },
    { title: "AI & Machine Learning Applications in Bioenergy", status: "Active", meta: "Just now", note: "AI applications in bioenergy.", details: { Link: "/program/scientific-sessions/ai-machine-learning-applications-in-bioenergy", Description: "Artificial intelligence and machine learning applications in bioenergy." } },
    { title: "Microbial & Synthetic Biology Approaches for Biofuel Synthesis", status: "Active", meta: "Just now", note: "Microbial and synthetic biology.", details: { Link: "/program/scientific-sessions/microbial-synthetic-biology-approaches-for-biofuel-synthesis", Description: "Microbial and synthetic biology approaches for biofuel synthesis." } },
    { title: "Pyrolysis, Gasification & Hydrothermal Liquefaction of Biomass", status: "Active", meta: "Just now", note: "Thermochemical conversion.", details: { Link: "/program/scientific-sessions/pyrolysis-gasification-hydrothermal-liquefaction-of-biomass", Description: "Pyrolysis, gasification, and hydrothermal liquefaction of biomass." } },
    { title: "Carbon Capture & Utilization in Biofuel Processes", status: "Active", meta: "Just now", note: "Carbon capture and utilization.", details: { Link: "/program/scientific-sessions/carbon-capture-utilization-in-biofuel-processes", Description: "Carbon capture and utilization in biofuel processes." } },
    { title: "Anaerobic Digestion & Biogas Upgrading Technologies", status: "Active", meta: "Just now", note: "Anaerobic digestion and biogas.", details: { Link: "/program/scientific-sessions/anaerobic-digestion-biogas-upgrading-technologies", Description: "Anaerobic digestion and biogas upgrading technologies." } },
    { title: "Hydrogen Production from Biomass & Bioenergy Applications", status: "Active", meta: "Just now", note: "Biomass hydrogen production.", details: { Link: "/program/scientific-sessions/hydrogen-production-from-biomass-bioenergy-applications", Description: "Hydrogen production from biomass and bioenergy applications." } },
    { title: "Waste-to-Energy: Agricultural & Industrial Waste Conversion", status: "Active", meta: "Just now", note: "Waste-to-energy conversion.", details: { Link: "/program/scientific-sessions/waste-to-energy-agricultural-industrial-waste-conversion", Description: "Agricultural and industrial waste-to-energy conversion." } },
    { title: "Life Cycle Assessment & Carbon Footprint of Biofuels", status: "Active", meta: "Just now", note: "Life-cycle and carbon assessment.", details: { Link: "/program/scientific-sessions/life-cycle-assessment-carbon-footprint-of-biofuels", Description: "Life-cycle assessment and carbon footprint of biofuels." } },
    { title: "Biofuels & Climate Change Mitigation Strategies", status: "Active", meta: "Just now", note: "Climate change mitigation.", details: { Link: "/program/scientific-sessions/biofuels-climate-change-mitigation-strategies", Description: "Biofuels and climate change mitigation strategies." } },
    { title: "Biomass Feedstocks and Energy Crops", status: "Active", meta: "Default website", note: "Feedstocks and energy crops.", details: { Link: "/program/scientific-sessions/biomass-feedstocks-energy-crops", Description: "Biomass feedstocks, energy crops, and sustainable resource development." } },
    { title: "Bioethanol Production and Technologies", status: "Active", meta: "Default website", note: "Bioethanol production.", details: { Link: "/program/scientific-sessions/bioethanol-production-technologies", Description: "Advances in bioethanol production technologies and sustainable processing." } },
    { title: "Biodiesel Production and Applications", status: "Active", meta: "Default website", note: "Biodiesel production.", details: { Link: "/program/scientific-sessions/biodiesel-production-applications", Description: "Biodiesel production pathways, quality, applications, and commercialization." } },
    { title: "Advanced Cellulosic Biofuels", status: "Active", meta: "Default website", note: "Cellulosic biofuels.", details: { Link: "/program/scientific-sessions/advanced-cellulosic-biofuels", Description: "Advanced cellulosic biofuel technologies and conversion of lignocellulosic resources." } },
    { title: "Algal Biofuels and Bioproducts", status: "Active", meta: "Default website", note: "Algal biofuels.", details: { Link: "/program/scientific-sessions/algal-biofuels-bioproducts", Description: "Algal cultivation, conversion, biofuels, and high-value bioproducts." } },
    { title: "Biogas and Biomethane Technologies", status: "Active", meta: "Default website", note: "Biogas and biomethane.", details: { Link: "/program/scientific-sessions/biogas-biomethane-technologies", Description: "Biogas production, biomethane upgrading, and renewable gas applications." } },
    { title: "Biohydrogen Production and Applications", status: "Active", meta: "Default website", note: "Biohydrogen.", details: { Link: "/program/scientific-sessions/biohydrogen-production-applications", Description: "Biological hydrogen production pathways, systems, and energy applications." } },
    { title: "Sustainable Aviation Fuels", status: "Active", meta: "Default website", note: "Sustainable aviation fuels.", details: { Link: "/program/scientific-sessions/sustainable-aviation-fuels", Description: "Sustainable aviation fuels, feedstocks, conversion technologies, and policy." } },
    { title: "Thermochemical Conversion of Biomass", status: "Active", meta: "Default website", note: "Thermochemical conversion.", details: { Link: "/program/scientific-sessions/thermochemical-conversion-biomass", Description: "Pyrolysis, gasification, combustion, and other thermochemical biomass conversion routes." } },
    { title: "Biochemical Conversion Processes", status: "Active", meta: "Default website", note: "Biochemical conversion.", details: { Link: "/program/scientific-sessions/biochemical-conversion-processes", Description: "Enzymatic, fermentation, and biological conversion processes for bioenergy." } },
    { title: "Biorefinery Design and Integration", status: "Active", meta: "Default website", note: "Biorefinery design.", details: { Link: "/program/scientific-sessions/biorefinery-design-integration", Description: "Integrated biorefinery design, process optimization, and co-product development." } },
    { title: "Enzyme Engineering for Bioenergy", status: "Active", meta: "Default website", note: "Enzyme engineering.", details: { Link: "/program/scientific-sessions/enzyme-engineering-bioenergy", Description: "Enzyme discovery, engineering, and applications in biofuel production." } },
    { title: "Microbial Engineering and Synthetic Biology", status: "Active", meta: "Default website", note: "Microbial engineering.", details: { Link: "/program/scientific-sessions/microbial-engineering-synthetic-biology", Description: "Microbial engineering and synthetic biology for sustainable biofuel synthesis." } },
    { title: "Waste-to-Energy Pathways", status: "Active", meta: "Default website", note: "Waste-to-energy.", details: { Link: "/program/scientific-sessions/waste-to-energy-pathways", Description: "Agricultural, municipal, and industrial waste conversion into renewable energy." } },
    { title: "Life Cycle Assessment of Biofuels", status: "Active", meta: "Default website", note: "Life-cycle assessment.", details: { Link: "/program/scientific-sessions/life-cycle-assessment-biofuels", Description: "Life-cycle assessment, sustainability indicators, and environmental performance of biofuels." } },
    { title: "Techno-Economic Assessment", status: "Active", meta: "Default website", note: "Techno-economic analysis.", details: { Link: "/program/scientific-sessions/techno-economic-assessment", Description: "Techno-economic assessment and scale-up of bioenergy technologies." } },
    { title: "Bioenergy Policy and Regulation", status: "Active", meta: "Default website", note: "Policy and regulation.", details: { Link: "/program/scientific-sessions/bioenergy-policy-regulation", Description: "Bioenergy policy, regulation, markets, incentives, and deployment strategies." } },
    { title: "Circular Bioeconomy and Sustainable Development", status: "Active", meta: "Default website", note: "Circular bioeconomy.", details: { Link: "/program/scientific-sessions/circular-bioeconomy-sustainable-development", Description: "Circular bioeconomy models and sustainable development through renewable biological resources." } },
    { title: "Renewable Energy Systems and Bioenergy", status: "Active", meta: "Default website", note: "Renewable energy systems.", details: { Link: "/program/scientific-sessions/renewable-energy-systems-bioenergy", Description: "Integration of bioenergy with renewable energy systems and low-carbon infrastructure." } },
    { title: "Emerging Innovations in Biofuels and Bioenergy", status: "Active", meta: "Default website", note: "Emerging innovations.", details: { Link: "/program/scientific-sessions/emerging-innovations-biofuels-bioenergy", Description: "Emerging innovations, research directions, and future opportunities in biofuels and bioenergy." } },
  ],
  "testimonials-list": [{ title: "A clear, confident conference experience", status: "Draft", meta: "Written testimonial", note: "Not published" }],
  "video-testimonials": [{ title: "Why we return to Velentra", status: "Ready", meta: "02:14", note: "Video review pending" }],
  "email-search": [{ title: "Search the registration directory", status: "Ready", meta: "400 records", note: "Use the search field above" }],
  "unsubscribe-emails": [{ title: "Unsubscribe records", status: "400 records", meta: "Last sync today", note: "Export or review opt-outs" }],
};

const listColumns: Record<string, string[]> = {
  abstracts: ["Name", "Abstract Title", "Email", "Country", "Phone No", "Category", "Track Name", "Address", "Interested", "Organization", "Date", "Action"],
  brochures: ["Name", "Email", "Brochure", "Downloaded", "Date", "Action"],
  "unsubscribe-emails": ["Email", "Date", "Action"],
  registrations: ["Name", "Email", "Registration Type", "Status", "Date", "Action"],
  boardmembers: ["Name", "Email", "Designation", "Category", "Status", "Action"],
  "events-list": ["Event Name", "Start Date", "End Date", "Venue", "Status", "Action"],
  "conference-sessions": ["Title", "Date", "Venue", "Speaker", "Status", "Action"],
  "scientific-session-list": ["S.No", "Title", "Link", "Description", "Status", "Action"],
  "banner-images": ["S.No", "Title", "Image", "Status", "Updated", "Action"],
  "media-partner": ["S.No", "Partner", "Logo", "Website", "Status", "Action"],
};

const formFields: Record<string, string[]> = {
  "email-search": ["Email Address"],
  "add-event": ["Title", "Status", "Description"],
  "add-session": ["Title", "Status", "Description"],
  "add-scientific-session": ["Session Title", "Link", "Session Description", "Status"],
  tracks: ["Track name", "Short description", "Display order"],
  subtracks: ["Subtrack name", "Parent track", "Display order"],
  "registration-prices": ["Price name", "Amount", "Currency", "Availability"],
  "accommodation-prices": ["Accommodation type", "Price", "Availability", "Notes"],
  "banner-images": ["Banner title", "Image URL", "Alt text", "Display status"],
  "past-conference-info": ["Conference year", "Conference report", "Feature image URL", "Final program URL", "Past gallery URL"],
  "media-partner": ["Partner name", "Website URL", "Logo URL", "Display status"],
  exhibitors: ["Company name", "Contact email", "Booth or profile URL", "Description"],
  reviews: ["Reviewer name", "Review copy", "Event year", "Publish status"],
  "add-testimonial": ["Title", "Status", "Description"],
  "add-video-testimonial": ["Title", "Status", "Description"],
  "add-home-tab": ["Title", "Status", "Description"],
};

const settingsFields = ["Section title", "Visibility", "Content"];

const fieldSpecs: Record<string, FieldSpec[]> = {
  "email-search": [{ label: "Email Address", type: "email", placeholder: "name@example.com" }],
  "unsubscribe-emails": [{ label: "Email Address", type: "email", placeholder: "name@example.com" }],
  prices: ["Accommodation price 1", "Accommodation price 2", "Accommodation price 3"].map(label => ({ label })),
  "registration-dates": ["Conference date 1", "Conference date 2", "Conference date 3", "Conference date 4"].map(label => ({ label, type: "date" as const })),
  "default-currency": [{ label: "Default currency", type: "select", options: ["USD", "EUR", "GBP"] }],
  "accommodation-prices": ([{ label: "Accommodation status", type: "select" as const, options: ["Enable", "Disable"] }, { label: "Accommodation price 1" }, { label: "Accommodation price 2" }] as FieldSpec[]),
  "buttons-list": ["Button name 1", "File 1", "Button name 2", "File 2", "Button name 3", "File 3"].map(label => ({ label, type: label.startsWith("File") ? "file" as const : "text" as const })),
  "add-event": [{ label: "Name", placeholder: "Enter event name" }, { label: "Start date", type: "date" }, { label: "End date", type: "date" }, { label: "Venue" }, { label: "Link", type: "url" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Deleted"] }],
  "add-session": [{ label: "Title" }, { label: "Link", type: "url" }, { label: "Description", type: "textarea" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Deleted"] }],
  "add-scientific-session": [{ label: "Session Title" }, { label: "Link", type: "url" }, { label: "Session Description", type: "textarea" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Hidden"] }],
  "add-testimonial": [{ label: "Name" }, { label: "Image", type: "file" }, { label: "Designation" }, { label: "Comment", type: "textarea" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Deleted"] }],
  "add-video-testimonial": [{ label: "Name" }, { label: "Video URL", type: "url" }, { label: "Status", type: "select", options: ["Active", "Inactive"] }],
  "add-home-tab": [{ label: "Title" }, { label: "Content", type: "textarea" }],
  "header-section": ["Top Header", "Heading", "Start Date", "End Date", "Venue", "Hotel", "Address", "Phone", "WhatsApp", "Email", "Announcement Bar", "Navbar Menu Items", "About Heading", "About Content", "About Conference Image", "Home Page Title", "Home Page Description", "Home Page Keywords", "Abstract Submission Page Title", "Abstract Submission Page Description", "Abstract Submission Page Keywords", "Brochure Page Title", "Brochure Page Description", "Brochure Page Keywords", "Registration Page Title", "Registration Page Description", "Registration Page Keywords", "Organizing Committee Page Title", "Organizing Committee Page Description", "Organizing Committee Page Keywords", "Sessions Page Title", "Sessions Page Description", "Sessions Page Keywords", "Venue Page Title", "Venue Page Description", "Venue Page Keywords"].map(label => ({ label, type: label.includes("Date") ? "date" as const : label === "Email" ? "email" as const : label === "Announcement Bar" || label === "Navbar Menu Items" || label.includes("Description") || label.includes("Keywords") || label.includes("Header") || label.includes("Heading") || label === "Address" || label === "About Content" ? "textarea" as const : label.includes("Image") ? "file" as const : "text" as const })),
  "footer-section": ["Address", "For Program Enquiry", "General Queries", "Sponsors/Exhibitions", "Phone Number", "Whatsapp Number", "Website Link", "Conference Short Name", "Conference Theme", "Facebook Link", "Twitter Link", "Youtube Link", "LinkedIn Link", "Instagram Link", "Blog"].map(label => ({ label, type: label.includes("Enquiry") || label.includes("Queries") || label.includes("Exhibitions") ? "email" as const : label.includes("Link") || label === "Blog" ? "url" as const : "text" as const })),
  "theme-settings": [{ label: "Theme Color", type: "color" }, { label: "Accent Color", type: "color" }, { label: "Conference Logo", type: "file" }, { label: "Conference Logo Alt Text" }, { label: "Conference Logo Title" }, { label: "Upload Theme Banner", type: "file" }],
  "website-editor": ["Website title", "Hero subtitle", "Start date", "End date", "Venue", "Header logo URL", "Hero banner URL", "About copy", "Gallery image URLs", "Media partner logo URLs", "Navigation links", "Footer address", "Contact email", "Primary color", "Accent color", "Website status"].map(label => ({ label, type: label.includes("date") ? "date" as const : label.includes("copy") || label.includes("description") || label.includes("links") ? "textarea" as const : label.includes("URL") || label.includes("color") ? "url" as const : "text" as const })),
  "conference-credits": [{ label: "Credit Name" }, { label: "Details", type: "textarea" }, { label: "Credit Badge", type: "file" }],
  "add-member": [{ label: "Name" }, { label: "Image", type: "file" }, { label: "Email", type: "email" }, { label: "Phone" }, { label: "Country" }, { label: "Designation" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Deleted"] }],
  "add-representative": [{ label: "Name" }, { label: "Organization" }, { label: "Email", type: "email" }, { label: "Phone" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Deleted"] }],
  "add-track": [{ label: "Track name" }, { label: "Description", type: "textarea" }],
  "add-subtrack": [{ label: "Subtrack name" }, { label: "Parent track" }, { label: "Description", type: "textarea" }],
  "add-registration-price": [{ label: "Price name" }, { label: "Amount" }, { label: "Currency", type: "select", options: ["USD", "EUR", "GBP"] }, { label: "Status", type: "select", options: ["Active", "Inactive"] }],
  "add-banner": [{ label: "Banner title" }, { label: "Image", type: "file" }, { label: "Alt text" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Published"] }],
  "add-past-conference-info": [{ label: "Conference year" }, { label: "Conference report", type: "textarea" }, { label: "Feature image URL", type: "url" }, { label: "Final program URL", type: "url" }, { label: "Past gallery URL", type: "url" }],
  "add-media-partner": [{ label: "Partner name" }, { label: "Logo", type: "file" }, { label: "Website URL", type: "url" }, { label: "Status", type: "select", options: ["Active", "Inactive", "Published"] }],
  "add-exhibitor": [{ label: "Company name" }, { label: "Contact email", type: "email" }, { label: "Booth or profile URL", type: "url" }, { label: "Description", type: "textarea" }],
  "add-gallery": [{ label: "Title" }, { label: "Image", type: "file" }, { label: "Status", type: "select", options: ["Active", "Inactive"] }],
  "add-video-review": [{ label: "Review title" }, { label: "Reviewer name" }, { label: "Video URL", type: "url" }, { label: "Poster image", type: "file" }, { label: "Description", type: "textarea" }, { label: "Status", type: "select", options: ["Published", "Draft", "Hidden"] }],
  "add-page": [{ label: "Page title" }, { label: "Page slug" }, { label: "Content", type: "textarea" }],
};

const formActionLabels: Record<string, string> = { "add-scientific-session": "Save session", "unsubscribe-emails": "Add Unsubscribe Email", "website-editor": "Save Website", "header-section": "Update", "footer-section": "Update", "theme-settings": "Update", "conference-credits": "Update", prices: "Submit", "registration-dates": "Update", "default-currency": "Submit", "accommodation-prices": "Submit", "buttons-list": "Submit", "add-event": "Add", "add-session": "Submit", "add-testimonial": "Add", "add-video-testimonial": "Submit", "add-home-tab": "Add" };
const siteSettingsAliases: Record<string, Record<string, string>> = {
  "header-section": { "Top Header": "topHeader", Heading: "heading", "Start Date": "startDate", "End Date": "endDate", Venue: "venue", Hotel: "hotel", Address: "address", Phone: "headerPhone", WhatsApp: "headerWhatsapp", Email: "headerEmail", "Announcement Bar": "announcementBar", "Navbar Menu Items": "navbarItems", "About Heading": "aboutHeading", "About Content": "aboutContent", "About Conference Image": "aboutImageUrl" },
  "footer-section": { Address: "footerAddress", "For Program Enquiry": "email1", "General Queries": "email2", "Sponsors/Exhibitions": "email3", "Phone Number": "phone", "Whatsapp Number": "whatsapp", "Website Link": "websiteUrl", "Conference Short Name": "confShortname", "Conference Theme": "theme", "Facebook Link": "facebook", "Twitter Link": "twitter", "Youtube Link": "youtube", "LinkedIn Link": "linkedin", "Instagram Link": "instagram", Blog: "blog" },
  "theme-settings": { "Theme Color": "themeColor", "Accent Color": "accentColor", "Conference Logo": "conferenceLogoUrl", "Conference Logo Alt Text": "conferenceLogoAlt", "Conference Logo Title": "conferenceLogoTitle", "Upload Theme Banner": "themeBannerUrl" },
  "conference-credits": { "Credit Name": "creditName", Details: "creditDetails", "Credit Badge": "creditBadgeUrl" },
};
const emailSearchTables = ["abstracts", "clients", "contact", "downloadbrochure", "editorialboard", "email_messages", "follow_up", "forms_submission", "registration", "registration_users"];

const defaultRows = (feature: Feature): Row[] => [
  { title: `${feature.label} workspace`, status: "Ready", meta: "No records yet", note: "Create the first record to begin" },
];
const existingWebsiteRows = (featureId: string, eventId: string): Row[] => {
  const defaults: Record<string, Record<string, string>> = {
    "banner-images": { title: "Biofuels Conferences 2027", imageUrl: "/event-site/uploads/banners/2nd-edition-of-global-conference-on-3685.jpg", altText: "Biofuels Conferences 2027", displayStatus: "Published" },
    "past-conference-info": { conferenceYear: "Biofuels 2026", body: "Magnus Group successfully concluded the 3rd Edition of Global Conference on Biofuels and Bioenergy, held September 17-19, 2026, in Rome, Italy and Online as a Hybrid Event.", imageUrl: "/event-site/uploads/gallery/biofuels-2025-valencia-spain.jpg", programUrl: "/event-site/uploads/pdfs/final-program-biofuels-2026.pdf", galleryUrl: "/event-site/gallery/biofuels-2026-rome-italy" },
    "media-partner": { partnerName: "Conference Alerts", partnerUrl: "https://www.conferencealerts.in/eventdetail/2855037", partnerLogoUrl: "/event-site/uploads/logos/conference-alerts-8149.png", displayStatus: "Published" },
  };
  try {
    const raw = localStorage.getItem(`velentra-section-content-${eventId || "global"}`) || sessionStorage.getItem(`velentra-section-content-${eventId || "global"}`) || (eventId !== "global" ? localStorage.getItem("velentra-section-content-global") || sessionStorage.getItem("velentra-section-content-global") : null);
    const stored = raw ? JSON.parse(raw)?.[featureId] || {} : {};
    // The bundled website banner is a separate original record. New uploads are kept in managed-media rows and must not overwrite it.
    if (featureId === "banner-images") {
      const original = defaults[featureId];
      return [{ title: original.title, status: original.displayStatus || "Published", meta: "Just now", note: "Original website banner", details: { Image: original.imageUrl, "Image URL": original.imageUrl, "Alt text": original.altText, "Display status": original.displayStatus || "Published", Status: original.displayStatus || "Published" } }];
    }
    if (featureId === "past-conference-info") {
      const value = { ...defaults[featureId], ...stored };
      return [{ title: value.conferenceYear || "Biofuels 2026", status: value.status || "Published", meta: "Existing website information", note: value.body || "Past conference report", details: { "Conference year": value.conferenceYear || "", "Conference report": value.body || "", "Feature image URL": value.imageUrl || "", "Final program URL": value.programUrl || "", "Past gallery URL": value.galleryUrl || "" } }];
    }
    const original = defaults[featureId];
    return [{ title: original.partnerName, status: original.displayStatus || "Published", meta: "Just now", note: "Original website media partner", details: { "Website URL": original.partnerUrl, Logo: original.partnerLogoUrl, "Logo URL": original.partnerLogoUrl, "Display status": original.displayStatus || "Published", Status: original.displayStatus || "Published" } }];
  } catch { return []; }
};
const testimonialStorageKey = (eventId: string) => `velentra-testimonials-${eventId || "global"}`;
const testimonialPositionOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "First", "Middle", "Last"];
const abstractStorageKey = (eventId: string) => `velentra-abstracts-${eventId || "global"}`;
const defaultTestimonials: TestimonialRecord[] = [
  { id: "testimonial-kenichi", name: "Kenichi Komura", comment: "I learned a lot from the meeting. I enjoyed the Conference and visiting at Las Vegas.", image: "/event-site/uploads/testimonials/kenichi-komura-2906.jpg", designation: "Gifu University, Japan", status: "Active", position: "1" },
  { id: "testimonial-heechae", name: "Heechae Choi", comment: "Thank you for the fantastic arrangement of the past conference meeting in Singapore.", image: "/event-site/uploads/testimonials/heechae-choi-7099.jpg", designation: "University of Cologne, Germany", status: "Active", position: "2" },
  { id: "testimonial-mykyta", name: "Mykyta Tretiako", comment: "I would like to raise my compliments for organization of Congress. It was a great opportunity to meet and learn from professionals around the Globe.", image: "/event-site/uploads/testimonials/mykyta-tretiako-7544.jpg", designation: "King Abdullah University of science and technology, Saudi Arabia", status: "Active", position: "3" },
  { id: "testimonial-ili", name: "Ili Bazilah Abd Razak", comment: "The organization, speaker lineup, and engagement were excellent. The conference provided a valuable platform for knowledge exchange and collaboration.", image: "/event-site/uploads/testimonials/ili-bazilah-abd-razak-8485.jpg", designation: "Lead Researcher, FGV R&D Sdn Bhd, Malaysia", status: "Active", position: "4" },
  { id: "testimonial-dionysios", name: "Dionysios (Dion) D. Dionysiou", comment: "The conference was great and attendance was good until the last presentation. I learned some new areas from them.", image: "/event-site/uploads/testimonials/dionysios-dion-d-dionysiou-4481.jpg", designation: "University of Cincinnati, USA", status: "Active", position: "5" },
  { id: "testimonial-stanislaw", name: "Stanislaw Dzwigaj", comment: "I appreciate the conferences organized by Magnus Groups and participate in previous editions in Las Vegas, Rome, and Singapore.", image: "/event-site/uploads/testimonials/stanislaw-dzwigaj-9119.jpg", designation: "Sorbonne Universités, France", status: "Active", position: "6" },
  { id: "testimonial-mohamed", name: "Mohamed El-far", comment: "Greetings and thanks to you. You done very well and we have had excellent success.", image: "/event-site/uploads/testimonials/mohamed-el-far-8135.jpg", designation: "Mansoura University, Egypt", status: "Active", position: "7" },
  { id: "testimonial-quang", name: "Quang Nguyen Tran", comment: "Thank you for organizing the last conference in Singapore, it was a memorable event for me.", image: "/event-site/uploads/testimonials/quang-nguyen-tran-4955.png", designation: "École Nationale Supérieure de Chimie de Montpellier, France", status: "Active", position: "8" },
];

function applyWebsiteConfig(eventId: string, frame: HTMLIFrameElement) {
  try {
    const scopedKey = `velentra-site-config-${eventId}`;
    const stored = sessionStorage.getItem(scopedKey) ?? localStorage.getItem(scopedKey);
    if (!stored || !frame.contentDocument) return;
    const values = JSON.parse(stored) as Record<string, string>;
    const document = frame.contentDocument;
    if (values["Website title"]) { const heading = document.querySelector(".top-header h1"); if (heading) heading.textContent = values["Website title"]; }
    if (values["Hero subtitle"]) { const subtitle = document.querySelector(".top-header h4"); if (subtitle) subtitle.textContent = values["Hero subtitle"]; }
    if (values["Header logo URL"]) { const logo = document.querySelector<HTMLImageElement>(".top-logo"); if (logo) logo.src = values["Header logo URL"]; }
    if (values["Hero banner URL"]) { const banner = document.querySelector<HTMLImageElement>(".owl-bg-img img"); if (banner) banner.src = values["Hero banner URL"]; }
    if (values["Primary color"]) { document.querySelector<HTMLElement>(".top-header")?.style.setProperty("background-color", values["Primary color"]); document.querySelector<HTMLElement>("#header")?.style.setProperty("background-color", values["Primary color"]); }
    if (values["Accent color"]) document.querySelector<HTMLElement>(".flash-bar")?.style.setProperty("background-color", values["Accent color"]);
  } catch { /* Imported preview documents can be unavailable while the iframe is loading. */ }
}

function getFeature(id: string) {
  return allFeatures.find(feature => feature.id === id) ?? allFeatures[0];
}

export default function EmployeeDashboard({ onBack, username, eventId = "global", eventTitle, initialFeature = "dashboard" }: { onBack: () => void; username: string; eventId?: string; eventTitle?: string; initialFeature?: string }) {
  const [activeId, setActiveId] = useState(initialFeature);
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [genericPage, setGenericPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [savedRows, setSavedRows] = useState<Record<string, Row[]>>(() => { try { const parsed = JSON.parse(localStorage.getItem(`velentra-managed-media-${eventId || "global"}`) || sessionStorage.getItem(`velentra-managed-media-${eventId || "global"}`) || "{}"); return Object.prototype.hasOwnProperty.call(parsed, "scientific-session-list") ? parsed : { ...parsed, "scientific-session-list": [] }; } catch { return { "scientific-session-list": [] }; } });
  const [deletedRows, setDeletedRows] = useState<Record<string, string[]>>({});
  useEffect(() => {
    try {
      const serialized = JSON.stringify(savedRows);
      localStorage.setItem(`velentra-managed-media-${eventId || "global"}`, serialized);
      sessionStorage.setItem(`velentra-managed-media-${eventId || "global"}`, serialized);
      persistServerState(`velentra-managed-media-${eventId || "global"}`, eventId || "global", serialized).finally(() => document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*")));
    } catch { /* Preview storage can be unavailable. */ }
  }, [eventId, savedRows]);
  useEffect(() => {
    try {
      const rows = savedRows["scientific-session-list"];
      if (!rows) return;
      const key = `velentra-section-content-${eventId || "global"}`;
      const current = JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || "{}");
      current["scientific-sessions"] = { ...(current["scientific-sessions"] || {}), items: rows.map(row => ({ title: row.title, link: row.details?.Link || "", description: row.details?.["Session Description"] || "", fullDescription: row.details?.["Full Session Description"] || "", relatedSessions: rows.filter(other => other.title !== row.title && other.status !== "Hidden").map(other => other.title), isNew: row.details?.__managedScientificSession === "true", status: row.status })) };
      const serialized = JSON.stringify(current); localStorage.setItem(key, serialized); sessionStorage.setItem(key, serialized);
      persistServerState(key, eventId || "global", serialized).finally(() => document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*")));
    } catch { /* scoped website storage may be unavailable */ }
  }, [eventId, savedRows]);
  const [editingRow, setEditingRow] = useState<Row | null>(null);
  const [editingContext, setEditingContext] = useState<string | null>(null);
  const [websiteSelectedSection, setWebsiteSelectedSection] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [savingScientificSession, setSavingScientificSession] = useState(false);
  const [pageSize, setPageSize] = useState("10");
  const [brochureSearch, setBrochureSearch] = useState("");
  const [brochureRows, setBrochureRows] = useState<BrochureRecord[]>([]);
  const [selectedBrochure, setSelectedBrochure] = useState<BrochureRecord | null>(null);
  const [abstractRows, setAbstractRows] = useState<AbstractRecord[]>(() => {
    try { return JSON.parse(localStorage.getItem(abstractStorageKey(eventId)) ?? sessionStorage.getItem(abstractStorageKey(eventId)) ?? "[]") as AbstractRecord[]; } catch { return []; }
  });
  const [abstractSearch, setAbstractSearch] = useState("");
  const [abstractSubmissionUrl, setAbstractSubmissionUrl] = useState("");
  const [sessionRows, setSessionRows] = useState<SessionRecord[]>(() => { const stored = readEventRows<SessionRecord>("conference-sessions", eventId); return stored.length ? stored : defaultSessions; });
  const [scheduleDays, setScheduleDays] = useState<string[]>(() => { try { const stored = JSON.parse(localStorage.getItem(`velentra-schedule-days-${eventId || "global"}`) || sessionStorage.getItem(`velentra-schedule-days-${eventId || "global"}`) || "null"); return Array.isArray(stored) && stored.length ? stored : Array.from({ length: 10 }, (_, index) => `Day ${index + 1}`); } catch { return Array.from({ length: 10 }, (_, index) => `Day ${index + 1}`); } });
  const [sessionSearch, setSessionSearch] = useState("");
  const [sessionDayFilter, setSessionDayFilter] = useState("All days");
  const [sessionStatusFilter, setSessionStatusFilter] = useState("All statuses");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [galleryRows, setGalleryRows] = useState<GalleryRecord[]>(() => { const stored = readEventRows<GalleryRecord>("gallery", eventId); if (!stored.length) return defaultGallery; const known = new Set(stored.map(item => item.url)); const missing = defaultGallery.filter(item => !known.has(item.url)); return [...stored, ...missing.map((item, index) => ({ ...item, serial: stored.length + index + 1 }))]; });
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [gallerySearch, setGallerySearch] = useState("");
  const [galleryPage, setGalleryPage] = useState(1);
  const [selectedGalleryEvent, setSelectedGalleryEvent] = useState<string | null>(null);
  const [videoReviewRows, setVideoReviewRows] = useState<VideoReviewRecord[]>(() => { try { const key = videoReviewStorageKey(eventId); const stored = localStorage.getItem(key) ?? sessionStorage.getItem(key); const migrationKey = `${key}-existing-imported`; const base = stored === null || (stored === "[]" && !localStorage.getItem(migrationKey)) ? existingVideoReviews(eventId, eventTitle || "") : JSON.parse(stored) as VideoReviewRecord[]; if (stored === null || (stored === "[]" && !localStorage.getItem(migrationKey))) localStorage.setItem(migrationKey, "true"); return mergeWebsiteVideoReview(base, eventId, eventTitle || ""); } catch { return existingVideoReviews(eventId, eventTitle || ""); } });
  const [editingVideoReviewId, setEditingVideoReviewId] = useState<string | null>(null);
  const [videoReviewSearch, setVideoReviewSearch] = useState("");
  const [selectedVideoReviewEvent, setSelectedVideoReviewEvent] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => new Set(["Events", "Site Settings"]));
  const [testimonialRows, setTestimonialRows] = useState<TestimonialRecord[]>(() => {
    try {
      const stored = localStorage.getItem(testimonialStorageKey(eventId)) ?? sessionStorage.getItem(testimonialStorageKey(eventId));
      if (!stored) return defaultTestimonials;
      const parsed = JSON.parse(stored) as TestimonialRecord[];
      if (parsed.length === 1 && parsed[0]?.id === "testimonial-default") return defaultTestimonials;
      return parsed.map((item, index) => ({ ...item, position: item.position === "Testimonials section" ? String(index + 1) : item.position || String(index + 1) }));
    } catch { return defaultTestimonials; }
  });
  const [testimonialView, setTestimonialView] = useState("Default");
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const persistConferenceSessions = async (rows: SessionRecord[]) => {
    const key = `velentra-conference-sessions-${eventId || "global"}`;
    const serialized = JSON.stringify(rows);
    localStorage.setItem(key, serialized);
    sessionStorage.setItem(key, serialized);
    await persistServerState(key, eventId || "global", serialized);
    document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-session-sync" }, "*"));
  };
  const persistScientificSessions = async (rows: Row[]) => {
    const managedKey = `velentra-managed-media-${eventId || "global"}`;
    const sectionKey = `velentra-section-content-${eventId || "global"}`;
    const managedSerialized = JSON.stringify({ ...savedRows, "scientific-session-list": rows });
    const sectionCurrent = JSON.parse(localStorage.getItem(sectionKey) || sessionStorage.getItem(sectionKey) || "{}");
    const items = rows.map(row => ({ title: row.title, link: row.details?.Link || "", description: row.details?.["Session Description"] || "", fullDescription: row.details?.["Full Session Description"] || "", relatedSessions: rows.filter(other => other.title !== row.title && other.status !== "Hidden").map(other => other.title), isNew: row.details?.__managedScientificSession === "true", status: row.status }));
    const sectionSerialized = JSON.stringify({ ...sectionCurrent, "scientific-sessions": { ...(sectionCurrent["scientific-sessions"] || {}), items } });
    localStorage.setItem(managedKey, managedSerialized);
    sessionStorage.setItem(managedKey, managedSerialized);
    localStorage.setItem(sectionKey, sectionSerialized);
    sessionStorage.setItem(sectionKey, sectionSerialized);
    await Promise.all([
      persistServerState(managedKey, eventId || "global", managedSerialized),
      persistServerState(sectionKey, eventId || "global", sectionSerialized),
    ]);
    document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*"));
  };
  useEffect(() => { try { const serialized = JSON.stringify(testimonialRows); localStorage.setItem(testimonialStorageKey(eventId), serialized); sessionStorage.setItem(testimonialStorageKey(eventId), serialized); } catch { /* Preview storage can be unavailable. */ } }, [eventId, testimonialRows]);
  useEffect(() => { try { const serialized = JSON.stringify(galleryRows); localStorage.setItem(`velentra-gallery-${eventId || "global"}`, serialized); sessionStorage.setItem(`velentra-gallery-${eventId || "global"}`, serialized); } catch { /* Preview storage can be unavailable. */ } }, [eventId, galleryRows]);
  useEffect(() => { try { const serialized = JSON.stringify(videoReviewRows); localStorage.setItem(videoReviewStorageKey(eventId), serialized); sessionStorage.setItem(videoReviewStorageKey(eventId), serialized); } catch { /* Preview storage can be unavailable. */ } }, [eventId, videoReviewRows]);
  useEffect(() => {
    fetch("/event-site/gallery-manifest.json").then(response => response.json()).then((manifest: GalleryRecord[]) => {
      setGalleryRows(current => {
        const savedById = new Map(current.map(item => [item.id, item]));
        const imported = manifest.map(item => ({ ...item, ...(savedById.get(item.id) ?? {}) }));
        const importedIds = new Set(imported.map(item => item.id));
        const custom = current.filter(item => !importedIds.has(item.id) && (item.image.startsWith("data:") || !item.url.includes("magnusconferences.com/gallery/")));
        return [...imported, ...custom].map((item, index) => ({ ...item, serial: index + 1 }));
      });
    }).catch(() => { /* Keep the bundled summary defaults if the manifest is unavailable. */ });
  }, [eventId]);
  useEffect(() => {
    let cancelled = false;
    fetch(`/event-site/index.html?event=${encodeURIComponent(eventId)}`)
      .then(response => response.text())
      .then(html => {
        if (cancelled) return;
        const document = new DOMParser().parseFromString(html, "text/html");
        const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"));
        const seen = new Set<string>();
        const resources = eventId === "global" ? links
          .map(link => ({ href: link.href, label: link.textContent?.replace(/\s+/g, " ").trim() || link.title || "Conference brochure" }))
          .filter(item => {
            if (!/brochure|initial-announcement|final-program|abstract-book/i.test(item.href) || seen.has(item.href)) return false;
            seen.add(item.href);
            return true;
          })
          .map((item, index) => ({ id: `brochure-${index + 1}`, serial: index + 1, date: "—", name: item.label, email: "—", country: "—", phone: "—", address: "—", href: item.href })) : [];
        const downloads = readEventRows<BrochureRecord>("brochure-downloads", eventId).map((row, index) => ({ ...row, serial: row.serial || index + 1, isDownload: true }));
        setBrochureRows([...downloads, ...resources]);
      })
      .catch(() => setBrochureRows([]));
    return () => { cancelled = true; };
  }, [eventId]);
  useEffect(() => {
    try { const serialized = JSON.stringify(abstractRows); localStorage.setItem(abstractStorageKey(eventId), serialized); sessionStorage.setItem(abstractStorageKey(eventId), serialized); } catch { /* Preview storage can be unavailable. */ }
  }, [eventId, abstractRows]);
  useEffect(() => { void persistConferenceSessions(sessionRows).catch(() => { /* Keep the in-memory editor usable if the API is temporarily unavailable. */ }); }, [eventId, sessionRows]);
  useEffect(() => { try { const serialized = JSON.stringify(scheduleDays); localStorage.setItem(`velentra-schedule-days-${eventId || "global"}`, serialized); sessionStorage.setItem(`velentra-schedule-days-${eventId || "global"}`, serialized); } catch { /* Schedule-day storage can be unavailable. */ } }, [eventId, scheduleDays]);
  useEffect(() => {
    const syncEventRecords = () => {
      setAbstractRows(readEventRows<AbstractRecord>("abstracts", eventId));
      const storedSessions = readEventRows<SessionRecord>("conference-sessions", eventId);
      if (storedSessions.length) setSessionRows(storedSessions);
      const storedGallery = readEventRows<GalleryRecord>("gallery", eventId);
      if (storedGallery.length) setGalleryRows(storedGallery);
      const storedVideoReviews = localStorage.getItem(videoReviewStorageKey(eventId)) ?? sessionStorage.getItem(videoReviewStorageKey(eventId));
      if (storedVideoReviews !== null) {
        try { setVideoReviewRows(mergeWebsiteVideoReview(JSON.parse(storedVideoReviews) as VideoReviewRecord[], eventId, eventTitle || "")); } catch { setVideoReviewRows([]); }
      }
      const downloads = readEventRows<BrochureRecord>("brochure-downloads", eventId).map((row, index) => ({ ...row, serial: row.serial || index + 1, isDownload: true }));
      setBrochureRows(current => [...downloads, ...(eventId === "global" ? current.filter(row => !row.isDownload) : [])]);
    };
    window.addEventListener("storage", syncEventRecords);
    window.addEventListener("focus", syncEventRecords);
    const syncWebsiteVideo = () => setVideoReviewRows(current => mergeWebsiteVideoReview(current, eventId, eventTitle || ""));
    window.addEventListener("storage", syncWebsiteVideo);
    return () => { window.removeEventListener("storage", syncEventRecords); window.removeEventListener("focus", syncEventRecords); window.removeEventListener("storage", syncWebsiteVideo); };
  }, [eventId]);
  useEffect(() => {
    fetch(`/event-site/index.html?event=${encodeURIComponent(eventId)}`).then(response => response.text()).then(html => {
      const document = new DOMParser().parseFromString(html, "text/html");
      setAbstractSubmissionUrl(document.querySelector<HTMLAnchorElement>('a[href*="submit-abstract"]')?.href ?? "");
    }).catch(() => setAbstractSubmissionUrl(""));
  }, [eventId]);
  const active = getFeature(activeId);
  useEffect(() => { if (active.id === "video-review") setVideoReviewRows(current => mergeWebsiteVideoReview(current, eventId, eventTitle || "")); }, [active.id, eventId, eventTitle]);
  const websiteSectionDetails: Record<string, { name: string; fields: string[] }> = {
    header: { name: "Header", fields: ["Logo image", "Left header content", "Right header content", "Top header text", "Top header text color", "Event title", "Start date", "End date", "Venue", "Header background color", "Bottom date bar color", "Navigation links", "Font family", "Font size", "Text color", "Font weight", "Background color", "Spacing and padding"] },
    "conference-sessions": { name: "Conference Sessions", fields: ["Session title", "Session date", "Start time", "End time", "Room / venue", "Speakers", "Status"] },
    "buttons-list": { name: "Buttons List", fields: ["Button label", "Button URL", "Button style", "Button color", "Status"] },
    "home-tabs": { name: "Home Tabs", fields: ["Tab 1 title", "Tab 1 content", "Tab 2 title", "Tab 2 content", "Tab image URL", "Upload tab image"] },
  "header-section": { name: "Header Section", fields: ["Top Header", "Heading", "Start Date", "End Date", "Venue", "Hotel", "Address", "Phone", "WhatsApp", "Email", "Announcement Bar", "Navbar Menu Items", "About Heading", "About Content", "Upload About Conference Image"] },
    "footer-section": { name: "Footer Section", fields: ["Address", "For Program Enquiry", "General Queries", "Sponsors/Exhibitions", "Phone Number", "Whatsapp Number", "Website Link", "Conference Short Name", "Conference Theme", "Facebook Link", "Twitter Link", "Youtube Link", "LinkedIn Link", "Instagram Link", "Blog"] },
    "theme-settings": { name: "Theme Settings", fields: ["Theme Color", "Accent Color", "Conference Logo", "Conference Logo Alt Text", "Conference Logo Title", "Upload Theme Banner"] },
    "conference-credits": { name: "Conference Credits", fields: ["Credit Name", "Details", "Credit Badge"] },
    pages: { name: "Menu Pages", fields: ["Page title", "Page URL slug", "Page content", "Page image URL", "Upload page image"] },
    "menu-pages": { name: "Menu Pages", fields: ["Page title", "Page URL slug", "Page content", "Page image URL", "Upload page image"] },
    hero: { name: "Banner", fields: ["Hero headline", "Hero subtitle", "Banner image URL", "Button label", "Button URL"] },
    announcements: { name: "Announcements", fields: ["Announcement 1", "Announcement 2", "Announcement 3", "Announcement text color", "Announcement background color", "Rotation interval (seconds)"] },
    about: { name: "About content", fields: ["About heading", "Feature image URL", "About content"] },
    "scientific-sessions": { name: "Scientific sessions", fields: ["Scientific sessions heading", "Sessions introduction", "Session topics", "View sessions button label", "Sessions button URL"] },
    "past-conference": { name: "Past conference", fields: ["Past conference heading", "Conference year", "Conference report", "Feature image URL", "Final program URL", "Past gallery URL"] },
    "media-partner": { name: "Media partner", fields: ["Media partner heading", "Partner name", "Partner website URL", "Partner logo URL", "Upload partner logo"] },
    "conference-schedule": { name: "Conference schedule", fields: ["Schedule heading", "Day 1 label and date", "Day 2 label and date", "Day 3 label and date", "Schedule rows"] },
    "video-testimonials": { name: "Past conference videos", fields: ["Video title", "Video URL", "Poster image URL", "Video description"] },
    gallery: { name: "Photo gallery", fields: ["Gallery heading", "Image URLs", "Captions"] },
    testimonials: { name: "Testimonials", fields: ["Name", "Image", "Designation", "Comment", "Status"] },
    footer: { name: "Footer", fields: ["Address", "Contact email", "Phone number", "Footer content"] },
    "social-media": { name: "Social media links", fields: ["Facebook URL", "X / Twitter URL", "YouTube URL", "Blog URL", "Link labels"] },
  };

  const siteSettingsIds = ["header-section", "footer-section", "theme-settings", "conference-credits"];
  const [serverSectionContent, setServerSectionContent] = useState<Record<string, Record<string, string>>>({});
  const [navbarItems, setNavbarItems] = useState<NavbarItem[]>(defaultNavbarItems);
  const [quickLinksTitle, setQuickLinksTitle] = useState("Quick Links");
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>(defaultQuickLinks);
  const [pastConferenceInfo, setPastConferenceInfo] = useState<PastConferenceInfoRecord[]>(defaultPastConferenceInfo);
  const [editingPastConferenceId, setEditingPastConferenceId] = useState<string | null>(null);
  const [pastConferenceDraftLinks, setPastConferenceDraftLinks] = useState<PastConferenceLink[]>([]);
  useEffect(() => {
    let cancelled = false;
    const key = `velentra-section-content-${eventId || "global"}`;
    fetch(`/api/state?eventId=${encodeURIComponent(eventId || "global")}`, { credentials: "same-origin", cache: "no-store" })
      .then(response => response.ok ? response.json() as Promise<{ rows?: Array<{ storageKey?: string; value?: string }> }> : Promise.reject(new Error("state request failed")))
      .then(payload => {
        if (cancelled) return;
        const row = (payload.rows || []).find(item => item.storageKey === key && typeof item.value === "string");
        if (!row?.value) return;
        const parsed = JSON.parse(row.value) as Record<string, Record<string, string>>;
        setServerSectionContent(parsed);
        try { localStorage.setItem(key, row.value); sessionStorage.setItem(key, row.value); } catch { /* Storage can be unavailable in embedded previews. */ }
      })
      .catch(() => { /* Keep the local preview available when the API is offline. */ });
    return () => { cancelled = true; };
  }, [eventId]);
  useEffect(() => {
    let stored: Record<string, Record<string, unknown>> = {};
    try {
      const key = `velentra-section-content-${eventId || "global"}`;
      stored = JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || "{}");
    } catch { /* Continue with defaults when browser storage is unavailable. */ }
    const source = Object.keys(serverSectionContent).length ? serverSectionContent : stored;
    const raw = (source.header || source["header-section"] || {}) as Record<string, unknown>;
    setNavbarItems(legacyNavbarItems(raw.navbarItems ?? raw["Navbar Menu Items"]));
    setQuickLinksTitle(String(raw.quickLinksTitle || raw["Quick Links Title"] || "Quick Links"));
    setQuickLinks(normalizeQuickLinks(raw.quickLinks));
    const past = (source["past-conference"] || {}) as Record<string, unknown>;
    const legacyPast = Object.keys(past).length && !Array.isArray(past.items) && (past.body || past.conferenceYear || past.imageUrl)
      ? [{ id: "past-conference-legacy", title: String(past.title || past.conferenceYear || "Past Conference"), text: String(past.text || past.body || ""), imageUrl: String(past.imageUrl || ""), links: [{ id: "past-program-legacy", label: "Final Program", url: String(past.programUrl || "#") }, { id: "past-gallery-legacy", label: "Past Gallery", url: String(past.galleryUrl || "#") }].filter(link => link.url !== "#"), status: String(past.status || "Published") }]
      : past.items;
    setPastConferenceInfo(normalizePastConferenceInfo(legacyPast));
  }, [serverSectionContent, eventId]);
  const readSiteSettingsValues = (id: string) => {
    const defaults: Record<string, Record<string, string>> = {
      "header-section": { "Heading": eventTitle || "", "Start Date": "", "End Date": "", Venue: "", Hotel: "", Address: "" },
      "footer-section": { "Website URL": "", "Conference short name": eventTitle || "" },
      "theme-settings": { "Theme color": "", "Accent color": "" },
      "conference-credits": { "Credit title": "", "Credit content": "" },
    };
    try {
      const key = `velentra-section-content-${eventId || "global"}`;
      const raw = localStorage.getItem(key) || sessionStorage.getItem(key) || "{}";
      const content = Object.keys(serverSectionContent).length ? serverSectionContent : JSON.parse(raw) as Record<string, Record<string, string>>;
      const sectionKey = ({ "header-section": "header", "footer-section": "footer", "theme-settings": "theme", "conference-credits": "conference-credits" } as Record<string, string>)[id] || id;
      const fallbackKeys = ({ "header-section": ["header-section", "header"], "footer-section": ["footer-section", "footer"], "theme-settings": ["theme-settings", "theme"], "conference-credits": ["conference-credits"] } as Record<string, string[]>)[id] || [sectionKey, id];
      const storedSection = Object.assign({}, ...fallbackKeys.map(candidate => content[candidate] || {}));
      const legacyText = JSON.stringify(storedSection);
      const isLegacyEntSample = /Otolaryngology|Occidental Aran Park|ent@inovineconferences|Autism Research-2027|ENT-2027/i.test(legacyText);
      const section = Object.assign({}, ...fallbackKeys.map(candidate => defaultContent[candidate] || {}), ...(isLegacyEntSample ? [] : [storedSection]));
      const values = { ...(defaults[id] || {}) };
      (fieldSpecs[id] || []).forEach(field => {
        const normalized = field.label.toLowerCase().replace(/[^a-z0-9]/g, "");
        const alias = siteSettingsAliases[id]?.[field.label];
        const sourceKey = alias || Object.keys(section).find(candidate => candidate.toLowerCase().replace(/[^a-z0-9]/g, "") === normalized);
        if (sourceKey && section[sourceKey] != null) values[field.label] = String(section[sourceKey]);
      });
      return values;
    } catch {
      return defaults[id] || {};
    }
  };
  const openSiteSettingsPage = (id: string) => {
    setFormValues(readSiteSettingsValues(id));
    setWebsiteSelectedSection(id);
    selectFeature(id);
  };
  useEffect(() => {
    if (websiteSelectedSection && siteSettingsIds.includes(websiteSelectedSection) && Object.keys(serverSectionContent).length) {
      setFormValues(readSiteSettingsValues(websiteSelectedSection));
    }
  }, [serverSectionContent]);
  const selectFeature = (id: string) => {
    const parent = sections.find(section => section.items.some(feature => feature.id === id));
    if (parent) {
      setExpandedSections(current => {
        const next = new Set(current);
        next.add(parent.label);
        return next;
      });
    }
    setActiveId(id);
    setSearch("");
    setGenericPage(1);
    setNotice("");
    setMobileNav(false);
  };

  const openWebsiteConfigurationTab = () => {
    setWebsiteSelectedSection(null);
    selectFeature("website-editor");
  };


  const beginEdit = async (row: Row) => {
    const target = createTargetByFeature[active.id];
    if (!target) {
      setNotice(`${row.title} is ready for review.`);
      return;
    }
    setEditingRow(row);
    setEditingContext(active.id);
    const initialSessionTitle = row.title;
    setFormValues({
      ...(row.details ?? {}),
      Name: row.title,
      Title: row.title,
      ...(active.id === "scientific-session-list" ? {
        "Session Title": row.title,
        Link: row.details?.Link ?? "",
        "Session Description": row.details?.["Session Description"] ?? "",
        "Full Session Description": row.details?.["Full Session Description"] ?? "",
        "Related Sessions": row.details?.["Related Sessions"] ?? "",
        Status: row.status,
      } : {}),
    });
    selectFeature(target);
    if (active.id === "scientific-session-list") {
      const link = row.details?.Link || `/program/scientific-sessions/${gallerySlug(row.title)}`;
      const mirrorPath = link.startsWith("/") ? link : `/program/scientific-sessions/${gallerySlug(row.title)}`;
      try {
        const response = await fetch(`/event-site/mirror${mirrorPath.replace(/\/$/, "")}/index.html`, { cache: "no-store" });
        if (!response.ok) return;
        const html = await response.text();
        const document = new DOMParser().parseFromString(html, "text/html");
        const websiteTitle = document.querySelector(".session-individual .s-titel, .page-title h1")?.textContent?.trim();
        if (!websiteTitle) return;
        setFormValues(current => ({
          ...current,
          ...(websiteTitle && current["Session Title"] === initialSessionTitle ? { "Session Title": websiteTitle } : {}),
        }));
      } catch {
        // The editable local row remains available if a mirrored page is unavailable.
      }
    }
  };

  const deleteRow = (row: Row) => {
    const deletionKeys = [row.title, row.details?.Title, row.details?.["Session Title"], row.details?.Link, row.details?.__scientificSessionSourceTitle].filter(Boolean) as string[];
    setDeletedRows(current => ({ ...current, [active.id]: [...new Set([...(current[active.id] ?? []), ...deletionKeys])] }));
    const existing = savedRows[active.id] ?? (active.id === "scientific-session-list" ? rowsByFeature[active.id] ?? [] : []);
    const updated = existing.filter(item => !deletionKeys.includes(item.title) && !deletionKeys.includes(item.details?.Title ?? "") && !deletionKeys.includes(item.details?.["Session Title"] ?? "") && !deletionKeys.includes(item.details?.Link ?? "") && !deletionKeys.includes(item.details?.__scientificSessionSourceTitle ?? ""));
    setSavedRows(current => ({ ...current, [active.id]: updated }));
    if (active.id === "scientific-session-list") void persistScientificSessions(updated).then(() => setNotice("Deleted successfully")).catch(() => setNotice("The Scientific Session could not be deleted. Please try again."));
    window.setTimeout(() => document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*")), 0);
    setNotice(`${row.title} was deleted from this event website.`);
  };

  const toggleSection = (label: string) => {
    setExpandedSections(current => {
      const next = new Set(current);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const addRecord = () => {
    const target = active.createTarget ?? createTargetByFeature[active.id];
    if (target) {
      setEditingRow(null);
      setEditingContext(null);
      setFormValues({});
      selectFeature(target);
      return;
    }
    setNotice(`${active.label} is ready for a new record.`);
  };

  const saveStructuredHeader = async () => {
    try {
      const key = `velentra-section-content-${eventId || "global"}`;
      const current = (Object.keys(serverSectionContent).length ? serverSectionContent : JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || "{}")) as Record<string, Record<string, unknown>>;
      const next = {
        ...current,
        header: {
          ...(current.header || current["header-section"] || {}),
          navbarItems,
          quickLinksTitle: quickLinksTitle.trim() || "Quick Links",
          quickLinks,
        },
      };
      const serialized = JSON.stringify(next);
      sessionStorage.setItem(key, serialized);
      await persistServerState(key, eventId || "global", serialized);
      setServerSectionContent(next as unknown as Record<string, Record<string, string>>);
      document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*"));
      setNotice("Navbar Menu Items and Quick Links updated successfully.");
    } catch {
      setNotice("Navbar Menu Items and Quick Links could not be saved. Please try again.");
    }
  };

  const savePastConferenceInfo = async (records: PastConferenceInfoRecord[]) => {
    try {
      const key = `velentra-section-content-${eventId || "global"}`;
      const current = (Object.keys(serverSectionContent).length ? serverSectionContent : JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || "{}")) as Record<string, Record<string, unknown>>;
      const next = { ...current, "past-conference": { ...(current["past-conference"] || {}), items: records } };
      const serialized = JSON.stringify(next);
      sessionStorage.setItem(key, serialized);
      await persistServerState(key, eventId || "global", serialized);
      setServerSectionContent(next as unknown as Record<string, Record<string, string>>);
      document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*"));
      setNotice("Past Conference Information updated successfully.");
    } catch {
      setNotice("Past Conference Information could not be saved. Please try again.");
    }
  };

  const saveForm = async () => {
    if (active.id === "add-past-conference-info") {
      const title = formValues.Title?.trim() || "Past Conference Information";
      const record: PastConferenceInfoRecord = { id: editingPastConferenceId || `past-conference-${Date.now()}`, title, text: formValues.Text || "", imageUrl: formValues["Image URL"] || "", links: pastConferenceDraftLinks.filter(link => link.label.trim() && link.url.trim()), status: formValues.Status || "Published" };
      const updated = editingPastConferenceId ? pastConferenceInfo.map(item => item.id === editingPastConferenceId ? record : item) : [...pastConferenceInfo, record];
      setPastConferenceInfo(updated);
      setEditingPastConferenceId(null);
      setPastConferenceDraftLinks([]);
      setFormValues({});
      await savePastConferenceInfo(updated);
      selectFeature("past-conference-info");
      return;
    }
    if (active.id === "add-scientific-session") {
      if (savingScientificSession) return;
      const title = formValues["Session Title"]?.trim() || "";
      if (!title) { setNotice("Enter a session title before saving."); return; }
      const wasEditing = Boolean(editingRow);
      const scientificSourceTitle = editingRow?.details?.__scientificSessionSourceTitle || editingRow?.title;
      const existing = savedRows["scientific-session-list"] ?? rowsByFeature["scientific-session-list"] ?? [];
      const newRow: Row = {
        title,
        status: formValues.Status || "Active",
        meta: "Just now",
        note: "Created in this employee workspace",
        details: {
          ...formValues,
          Link: scientificSessionUrlFromTitle(title),
          Description: formValues["Session Description"] || "",
          "Full Session Description": formValues["Full Session Description"] || "",
          "Related Sessions": "",
          ...(scientificSourceTitle ? { __scientificSessionSourceTitle: scientificSourceTitle } : {}),
          ...(!editingRow ? { __managedScientificSession: "true" } : {}),
        },
      };
      const updated = editingRow
        ? existing.map(row => row.title === editingRow.title || row.details?.["Session Title"] === editingRow.title || row.details?.Link === editingRow.details?.Link || (scientificSourceTitle && (row.details?.__scientificSessionSourceTitle === scientificSourceTitle || row.details?.Title === scientificSourceTitle)) ? newRow : row)
        : [...existing, newRow];
      try {
        setSavingScientificSession(true);
        setSavedRows(current => ({ ...current, "scientific-session-list": updated }));
        setEditingRow(null); setEditingContext(null); setFormValues({});
        setNotice(`Scientific Session ${wasEditing ? "updated" : "added"}; saving to the event website…`);
        await persistScientificSessions(updated);
        selectFeature("scientific-session-list");
        setNotice(`Scientific Session ${wasEditing ? "updated" : "added"} successfully.`);
      } catch {
        setNotice("The Scientific Session could not be saved. Please try again.");
      } finally {
        setSavingScientificSession(false);
      }
      return;
    }
    if (active.id === "add-video-review") {
      const record: VideoReviewRecord = { id: editingVideoReviewId ?? `video-review-${Date.now()}`, serial: editingVideoReviewId ? (videoReviewRows.find(item => item.id === editingVideoReviewId)?.serial ?? videoReviewRows.length + 1) : videoReviewRows.length + 1, eventSlug: selectedVideoReviewEvent ?? eventId, eventTitle: eventTitle || "Selected past conference", title: formValues["Review title"] ?? "", reviewer: formValues["Reviewer name"] ?? "", videoUrl: formValues["Video URL"] ?? "", posterImage: formValues["Poster image"] ?? "", description: formValues.Description ?? "", status: formValues.Status ?? "Published" };
      setVideoReviewRows(current => editingVideoReviewId ? current.map(item => item.id === editingVideoReviewId ? record : item) : [...current, record]);
      setNotice(`Video review ${editingVideoReviewId ? "updated" : "added"} and synchronized to ${eventTitle || "this event website"}.`);
      setEditingVideoReviewId(null); setFormValues({}); selectFeature("video-review");
      return;
    }
    if (active.id === "add-gallery") {
      const title = formValues.Title ?? "";
      const record: GalleryRecord = { id: editingGalleryId ?? `gallery-${Date.now()}`, serial: editingGalleryId ? (galleryRows.find(item => item.id === editingGalleryId)?.serial ?? galleryRows.length + 1) : galleryRows.length + 1, title, image: formValues.Image ?? "", url: formValues.URL || galleryUrlFromTitle(title), status: formValues.Status ?? "Published" };
      setGalleryRows(current => editingGalleryId ? current.map(item => item.id === editingGalleryId ? record : item) : [...current, record]);
      setNotice(`Gallery item ${editingGalleryId ? "updated" : "added"} for ${eventTitle || "this event"}.`);
      setEditingGalleryId(null); setFormValues({}); selectFeature("gallery");
      return;
    }
    if (active.id === "add-session") {
      const selectedDay = formValues.Day ?? "Day 1";
      const candidateTime = (formValues.Time ?? "").trim();
      const candidateStart = sessionStartMinutes(candidateTime);
      const duplicateTime = Number.isFinite(candidateStart) && sessionRows.some(item => item.id !== editingSessionId && item.day === selectedDay && sessionStartMinutes(item.time) === candidateStart);
      if (duplicateTime) { setNotice(`This time slot is already used on ${selectedDay}. Choose a different start time.`); return; }
      const existingDayDate = sessionRows.find(item => item.day === selectedDay && item.date)?.date;
      const record: SessionRecord = { id: editingSessionId ?? `session-${Date.now()}`, serial: editingSessionId ? (sessionRows.find(item => item.id === editingSessionId)?.serial ?? sessionRows.length + 1) : sessionRows.length + 1, day: selectedDay, date: existingDayDate ?? formValues.Date ?? "", time: formValues.Time ?? "", title: formValues.Title ?? "", venue: formValues.Venue ?? "", speaker: formValues.Speaker ?? "", status: formValues.Status ?? "Draft" };
      const wasEditing = Boolean(editingSessionId);
      const updated = editingSessionId ? sessionRows.map(item => item.id === editingSessionId ? record : item) : [...sessionRows, record];
      try {
        setSessionRows(updated);
        await persistConferenceSessions(updated);
        setNotice("Saved successfully");
        setEditingSessionId(null); setFormValues({}); selectFeature("conference-sessions");
      } catch {
        setNotice("The session could not be saved. Please try again.");
      }
      return;
    }
    if (active.id === "add-testimonial") {
      const record: TestimonialRecord = { id: editingTestimonialId ?? `testimonial-${Date.now()}`, name: formValues.Name ?? "", comment: formValues.Comment ?? "", image: formValues.Image ?? "", designation: formValues.Designation ?? "", status: formValues.Status ?? "Active", position: formValues.Position ?? String(testimonialRows.length + 1) };
      setTestimonialRows(current => editingTestimonialId ? current.map(item => item.id === editingTestimonialId ? record : item) : [record, ...current]);
      setEditingTestimonialId(null);
      setFormValues({});
      setNotice(`Testimonial ${editingTestimonialId ? "updated" : "added"} for ${eventTitle || "this event"}.`);
      selectFeature("testimonials-list");
      return;
    }
    if (active.id === "website-editor") {
      try { const serialized = JSON.stringify(formValues); sessionStorage.setItem(`velentra-site-config-${eventId}`, serialized); localStorage.setItem(`velentra-site-config-${eventId}`, serialized); } catch { /* Preview storage can be unavailable. */ }
      setNotice("Website content, images, logos, and publishing settings saved for Employee and Admin access.");
      return;
    }
    if (siteSettingsIds.includes(active.id)) {
      try {
        const key = `velentra-section-content-${eventId || "global"}`;
        const current = Object.keys(serverSectionContent).length
          ? serverSectionContent
          : JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || "{}");
        const sectionId = ({ "header-section": "header", "footer-section": "footer", "theme-settings": "theme", "conference-credits": "conference-credits" } as Record<string, string>)[active.id] || active.id;
        const canonicalValues = Object.fromEntries(Object.entries(formValues).map(([label, value]) => [siteSettingsAliases[active.id]?.[label] || label, value]));
        const serialized = JSON.stringify({ ...current, [sectionId]: { ...(current[sectionId] || {}), ...canonicalValues } });
        // Keep this write in session storage and persist explicitly below. A localStorage
        // write would also trigger the global storage bridge, causing a second concurrent
        // PUT for the same row and making image saves intermittently fail.
        sessionStorage.setItem(key, serialized);
        await persistServerState(key, eventId || "global", serialized);
        setServerSectionContent(JSON.parse(serialized));
        document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*"));
        setNotice(`${active.label} updated successfully.`);
      } catch {
        setNotice(`${active.label} could not be saved. Please try again.`);
      }
      return;
    }
    if (active.id === "email-search") {
      setNotice("Email search completed in the local preview.");
      return;
    }
    const returnTarget = editingContext ?? formReturnTargets[active.id] ?? active.id;
    const title = returnTarget === "scientific-session-list"
      ? (formValues["Session Title"] || formValues.Name || formValues.Title || `${active.label} draft ${Date.now().toString().slice(-4)}`)
      : (formValues.Name || formValues.Title || formValues["Session Title"] || formValues["Banner title"] || formValues["Partner name"] || formValues["Conference year"] || `${active.label} draft ${Date.now().toString().slice(-4)}`);
    const scientificLink = returnTarget === "scientific-session-list" && title
      ? (formValues.Link || `/program/scientific-sessions/${title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`)
      : formValues.Link;
    const scientificSourceTitle = editingRow?.details?.__scientificSessionSourceTitle || editingRow?.title;
    const newRow: Row = {
      title,
      status: formValues.Status || formValues["Display status"] || "Draft",
      meta: "Just now",
      note: "Created in this employee workspace",
      details: { ...formValues, ...(returnTarget === "scientific-session-list" ? { Link: scientificLink, ...(scientificSourceTitle ? { __scientificSessionSourceTitle: scientificSourceTitle } : {}), ...(!editingRow ? { __managedScientificSession: "true" } : {}) } : {}), Description: formValues["Session Description"] || formValues.Description || "", "Full Session Description": formValues["Full Session Description"] || "", "Related Sessions": formValues["Related Sessions"] || "", ...(editingRow && ["banner-images", "media-partner"].includes(returnTarget) ? { __managedOriginal: "true" } : {}) },
    };
    if (["past-conference-info"].includes(returnTarget) || (editingRow && ["banner-images", "media-partner"].includes(returnTarget))) {
      try {
        const key = `velentra-section-content-${eventId || "global"}`;
        const currentRaw = localStorage.getItem(key) || sessionStorage.getItem(key) || "{}";
        const content = JSON.parse(currentRaw);
        const sectionId = returnTarget === "banner-images" ? "hero" : returnTarget === "past-conference-info" ? "past-conference" : "media-partner";
        content[sectionId] = returnTarget === "banner-images"
          ? { title, imageUrl: formValues.Image || formValues["Image URL"] || "", altText: formValues["Alt text"] || title, status: newRow.status }
          : returnTarget === "past-conference-info"
            ? { title: "Past Conference Information", conferenceYear: formValues["Conference year"] || title, body: formValues["Conference report"] || "", imageUrl: formValues["Feature image URL"] || "", programUrl: formValues["Final program URL"] || "", galleryUrl: formValues["Past gallery URL"] || "", status: newRow.status }
            : { title: "Media Partner", partnerName: formValues["Partner name"] || title, partnerUrl: formValues["Website URL"] || "", partnerLogoUrl: formValues.Logo || formValues["Logo URL"] || "", status: newRow.status };
        const serialized = JSON.stringify(content);
        localStorage.setItem(key, serialized); sessionStorage.setItem(key, serialized);
        document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*"));
      } catch { /* Preview storage can be unavailable. */ }
    }
    setSavedRows(current => {
      const existing = current[returnTarget] ?? (["banner-images", "past-conference-info", "media-partner"].includes(returnTarget) ? existingWebsiteRows(returnTarget, eventId) : rowsByFeature[returnTarget] ?? []);
      const updated = editingRow
        ? existing.map(row => row.title === editingRow.title || (scientificSourceTitle && row.details?.__scientificSessionSourceTitle === scientificSourceTitle) ? newRow : row)
        : [...existing, newRow];
      return { ...current, [returnTarget]: updated };
    });
    window.setTimeout(() => document.querySelectorAll<HTMLIFrameElement>("iframe").forEach(frame => frame.contentWindow?.postMessage({ type: "velentra-config-sync" }, "*")), 0);
    setEditingRow(null);
    setEditingContext(null);
    setFormValues({});
    setNotice(`${active.label} ${editingRow ? "updated" : "saved"} in this local preview.`);
    selectFeature(returnTarget);
  };

  const renderDashboard = () => (
    <>
      <div className="employee-page-heading employee-dashboard-heading">
        <div><h1>Dashboard</h1></div>
      </div>
      <div className="employee-stats-grid">
        <StatCard label="Abstracts" value="0" actionLabel="View Details" icon={FileText} tone="blue" action={() => selectFeature("abstracts")} />
        <StatCard label="Brochures" value="7" actionLabel="View Details" icon={BookOpenText} tone="blue" action={() => selectFeature("brochures")} />
        <StatCard label="Testimonials" value="0" actionLabel="View Details" icon={FileText} tone="blue" action={() => selectFeature("testimonials-list")} />
        <StatCard label="Email Search" value="" actionLabel="Search Records" icon={Search} tone="blue" action={() => selectFeature("email-search")} />
        <StatCard label="Unsubscribe Emails" value="400" actionLabel="View Records" icon={Mail} tone="blue" action={() => selectFeature("unsubscribe-emails")} />
      </div>
      <section className="employee-dashboard-section">
        <div className="employee-section-heading"><div><h2>Registrations</h2></div></div>
        <div className="employee-registration-grid">
          <StatCard label="Success registrations" value="0" actionLabel="View Details" icon={Check} tone="green" action={() => selectFeature("registrations")} />
          <StatCard label="Pending registrations" value="0" actionLabel="View Details" icon={ClipboardList} tone="red" action={() => selectFeature("registrations")} />
        </div>
      </section>
      <section className="employee-dashboard-section">
        <div className="employee-section-heading"><div><h2>Editorial Board</h2></div></div>
        <div className="employee-mini-grid">
          {["Organizing Committee", "Keynote Speakers", "Renowned Speakers", "Poster Presenters", "Invited Speakers", "Representatives"].map(label => <button key={label} type="button" className="employee-mini-card" onClick={() => selectFeature(allFeatures.find(feature => feature.label === label)?.id ?? "boardmembers")}><UsersRound size={17} /><span><strong>0</strong><small>{label}</small></span><ChevronRight size={15} /></button>)}
        </div>
      </section>
    </>
  );

  const renderFeature = () => {
    if (active.id === "abstracts") {
      const query = abstractSearch.trim().toLowerCase();
      const visibleAbstracts = abstractRows.filter(row => Object.values(row).join(" ").toLowerCase().includes(query));
      return <>
        <div className="employee-page-heading employee-feature-heading"><div><h1>Abstracts</h1></div></div>
        <section className="employee-abstracts-card">
          <div className="employee-abstracts-toolbar"><div className="employee-testimonials-title"><FileText size={16} /> Abstracts Upload</div><label className="employee-length-control">Show <select value={pageSize} onChange={event => setPageSize(event.target.value)}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select> entries</label><label className="employee-brochure-search">Search: <input type="search" value={abstractSearch} onChange={event => setAbstractSearch(event.target.value)} /></label>{abstractSubmissionUrl ? <a className="employee-primary-button employee-abstract-submit" href={abstractSubmissionUrl} target="_blank" rel="noreferrer">Submit Abstract <ArrowUpRight size={14} /></a> : null}</div>
          <div className="employee-table-wrap"><table className="employee-abstracts-table"><thead><tr><th>S.No</th><th>Name</th><th>Abstract Title</th><th>Email</th><th>Country</th><th>Phone No</th><th>Category</th><th>Track Name</th><th>Address</th><th>Interested</th><th>Organization</th><th>Date</th><th>Action</th></tr></thead><tbody>{visibleAbstracts.slice(0, Number(pageSize)).map((row, index) => <tr key={row.id}><td>{index + 1}</td><td>{row.name}</td><td>{row.abstractTitle}</td><td>{row.email}</td><td>{row.country}</td><td>{row.phone}</td><td>{row.category}</td><td>{row.trackName}</td><td>{row.address}</td><td>{row.interested}</td><td>{row.organization}</td><td>{row.date}</td><td><button className="employee-row-action" type="button" onClick={() => setNotice(`${row.name}'s abstract is selected for review.`)}>View</button></td></tr>)}{visibleAbstracts.length === 0 ? <tr><td colSpan={13}>No data available in table</td></tr> : null}</tbody></table></div>
          <div className="employee-table-footer"><span>Showing {visibleAbstracts.length ? 1 : 0} to {Math.min(visibleAbstracts.length, Number(pageSize))} of {visibleAbstracts.length} entries</span><div><button type="button" onClick={() => setNotice("Already on the first page.")}>Previous</button><button type="button" onClick={() => setNotice("Already on the last page.")}>Next</button></div></div>
        </section>
      </>;
    }
    if (active.id === "brochures") {
      const query = brochureSearch.trim().toLowerCase();
      const visibleBrochures = brochureRows.filter(row => [row.date, row.name, row.email, row.country, row.phone, row.address].join(" ").toLowerCase().includes(query));
      return <>
        <div className="employee-page-heading employee-feature-heading"><div><h1>Brochure Download</h1></div></div>
        <section className="employee-brochures-card">
          <div className="employee-brochures-toolbar"><div className="employee-testimonials-title"><BookOpenText size={16} /> List</div><label className="employee-length-control">Show <select value={pageSize} onChange={event => setPageSize(event.target.value)}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select> entries</label><label className="employee-brochure-search">Search: <input type="search" value={brochureSearch} onChange={event => setBrochureSearch(event.target.value)} /></label></div>
          <div className="employee-table-wrap"><table className="employee-brochures-table"><thead><tr><th>S.No</th><th>Date</th><th>Name</th><th>Email</th><th>Country</th><th>Phone No</th><th>Address</th><th>Actions</th></tr></thead><tbody>{visibleBrochures.slice(0, Number(pageSize)).map(row => <tr key={row.id}><td>{row.serial}</td><td>{row.date}</td><td>{row.name}</td><td>{row.email}</td><td>{row.country}</td><td>{row.phone}</td><td>{row.address}</td><td><button className="employee-brochure-view-button" type="button" onClick={() => setSelectedBrochure(row)} aria-label={`View details for ${row.name}`} title="View details"><Eye size={15} /></button></td></tr>)}{visibleBrochures.length === 0 ? <tr><td colSpan={8}>No brochure resources found in the event website.</td></tr> : null}</tbody></table></div>
          <div className="employee-table-footer"><span>Showing {visibleBrochures.length ? 1 : 0} to {Math.min(visibleBrochures.length, Number(pageSize))} of {visibleBrochures.length} entries</span><div><button type="button" onClick={() => setNotice("Already on the first page.")}>Previous</button><button type="button" onClick={() => setNotice("Already on the last page.")}>Next</button></div></div>
        </section>
        {selectedBrochure ? <div className="employee-brochure-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedBrochure(null); }}><section className="employee-brochure-modal" role="dialog" aria-modal="true" aria-labelledby="brochure-details-title"><div className="employee-brochure-modal-heading"><div><h2 id="brochure-details-title">Brochure details</h2><p>{eventTitle || "Selected event website"}</p></div><button className="employee-brochure-modal-close" type="button" onClick={() => setSelectedBrochure(null)} aria-label="Close brochure details"><X size={16} /></button></div><dl className="employee-brochure-modal-body"><dt>S.No</dt><dd>{selectedBrochure.serial}</dd><dt>Date</dt><dd>{selectedBrochure.date}</dd><dt>Name</dt><dd>{selectedBrochure.name}</dd><dt>Email</dt><dd>{selectedBrochure.email}</dd><dt>Country</dt><dd>{selectedBrochure.country}</dd><dt>Phone No</dt><dd>{selectedBrochure.phone}</dd><dt>Address</dt><dd>{selectedBrochure.address}</dd><dt>Event website resource</dt><dd><a href={selectedBrochure.href} target="_blank" rel="noreferrer">Open resource</a><br /><small>{selectedBrochure.href}</small></dd></dl></section></div> : null}
      </>;
    }
    if (active.id === "testimonials-list") {
      const visibleTestimonials = (testimonialView === "Posted Data" ? testimonialRows.filter(item => item.status === "Active") : testimonialRows).slice().sort((a, b) => { const rank = (value: string) => value === "First" ? -1 : value === "Middle" ? 500 : value === "Last" ? 999 : Number(value) || 0; return rank(a.position) - rank(b.position); });
      return <>
        <div className="employee-page-heading employee-feature-heading"><div><h1>Testimonials List</h1></div></div>
        {notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={15} /></button></div> : null}
        <section className="employee-testimonials-card">
          <div className="employee-testimonials-toolbar"><div className="employee-testimonials-title"><FileText size={16} /> Testimonials List</div><label>Frontend view selected by: <select value={testimonialView} onChange={event => setTestimonialView(event.target.value)}><option>Default</option><option>Posted Data</option></select></label><button className="employee-primary-button" type="button" onClick={() => { setEditingTestimonialId(null); setFormValues({ Status: "Active", Position: String(testimonialRows.length + 1) }); selectFeature("add-testimonial"); }}><Plus size={15} /> Add Testimonial</button></div>
          <div className="employee-table-wrap"><table className="employee-testimonials-table"><thead><tr><th>ID</th><th>Name</th><th>Comment</th><th>Image</th><th>Designation</th><th>Status</th><th>Display position</th><th>Action</th></tr></thead><tbody>{visibleTestimonials.length ? visibleTestimonials.map((row, index) => <tr key={row.id}><td>{index + 1}</td><td><strong>{row.name}</strong></td><td>{row.comment}</td><td>{row.image ? <img className="employee-testimonial-thumb" src={row.image} alt="" /> : "—"}</td><td>{row.designation}</td><td><span className="employee-status-pill">{row.status}</span></td><td>{row.position}</td><td><div className="employee-row-actions"><button className="employee-row-action" type="button" onClick={() => { setEditingTestimonialId(row.id); setFormValues({ Name: row.name, Comment: row.comment, Image: row.image, Designation: row.designation, Status: row.status, Position: row.position }); selectFeature("add-testimonial"); }}>Edit</button><button className="employee-row-delete employee-icon-delete" type="button" aria-label={`Delete testimonial by ${row.name}`} title="Delete testimonial" onClick={() => { if (window.confirm(`Delete testimonial by ${row.name}?`)) { setTestimonialRows(current => current.filter(item => item.id !== row.id)); setNotice("Testimonial deleted from this event website."); } }}><Trash2 size={16} /></button></div></td></tr>) : <tr><td colSpan={8}>No Testimonial found.</td></tr>}</tbody></table></div>
        </section>
      </>;
    }
    if (active.id === "video-review") {
      const query = videoReviewSearch.trim().toLowerCase();
      const scoped = selectedVideoReviewEvent ? videoReviewRows.filter(row => (row.eventSlug || eventId) === selectedVideoReviewEvent) : videoReviewRows;
      const visible = scoped.filter(row => [row.eventTitle, row.title, row.reviewer, row.description, row.status].join(" ").toLowerCase().includes(query));
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>Past Conference Video Review</h1><p>Manage event-wise video reviews shown in the Past Conference Review section.</p></div><button className="employee-primary-button" type="button" onClick={() => { setEditingVideoReviewId(null); setFormValues({ Status: "Published", "Reviewer name": "", "Review title": "" }); selectFeature("add-video-review"); }}><Plus size={15} /> Add Video Review</button></div>{notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={15} /></button></div> : null}<section className="employee-table-card employee-video-review-card"><div className="employee-table-controls"><strong>Video Reviews</strong><span>{visible.length} review{visible.length === 1 ? "" : "s"} synchronized to the event website</span><label className="employee-brochure-search">Search: <input type="search" value={videoReviewSearch} onChange={event => setVideoReviewSearch(event.target.value)} /></label></div><div className="employee-table-wrap"><table><thead><tr><th>S.No</th><th>Past conference</th><th>Review title</th><th>Reviewer</th><th>Video</th><th>Status</th><th>Action</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><td>{row.serial}</td><td>{row.eventTitle || eventTitle || "Selected event"}</td><td><strong>{row.title}</strong><small>{row.description}</small></td><td>{row.reviewer || "—"}</td><td>{row.videoUrl ? <a href={row.videoUrl} target="_blank" rel="noreferrer">Open video</a> : "—"}</td><td><span className="employee-status-pill">{row.status}</span></td><td><div className="employee-row-actions"><button className="employee-row-action" type="button" onClick={() => { setEditingVideoReviewId(row.id); setSelectedVideoReviewEvent(row.eventSlug || eventId); setFormValues({ "Review title": row.title, "Reviewer name": row.reviewer, "Video URL": row.videoUrl, "Poster image": row.posterImage, Description: row.description, Status: row.status }); selectFeature("add-video-review"); }}>Edit</button><button className="employee-row-delete employee-icon-delete" type="button" aria-label={`Delete ${row.title}`} onClick={() => { if (window.confirm(`Delete video review ${row.title}?`)) { setVideoReviewRows(current => current.filter(item => item.id !== row.id)); setNotice("Video review deleted from the event website."); } }}><Trash2 size={16} /></button></div></td></tr>)}{visible.length === 0 ? <tr><td colSpan={7}>No video reviews found. Add a review to publish it to the Past Conference Review section.</td></tr> : null}</tbody></table></div></section></>;
    }
    if (active.id === "add-video-review") {
      const setValue = (field: string, value: string) => setFormValues(current => ({ ...current, [field]: value }));
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>{editingVideoReviewId ? "Edit Past Conference Video Review" : "Add Past Conference Video Review"}</h1><p>Changes synchronize to the selected event website Past Conference Review section.</p></div></div><section className="employee-form-card employee-video-review-form"><div className="employee-form-grid"><label><span>Past conference / event</span><input value={eventTitle || "Selected event"} readOnly /></label><label><span>Review title</span><input value={formValues["Review title"] ?? ""} onChange={event => setValue("Review title", event.target.value)} placeholder="A memorable conference experience" /></label><label><span>Reviewer name</span><input value={formValues["Reviewer name"] ?? ""} onChange={event => setValue("Reviewer name", event.target.value)} /></label><label><span>Video URL</span><input type="url" value={formValues["Video URL"] ?? ""} onChange={event => setValue("Video URL", event.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></label><label><span>Poster image</span><input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setValue("Poster image", String(reader.result ?? "")); reader.readAsDataURL(file); }} />{formValues["Poster image"] ? <img className="employee-video-poster-preview" src={formValues["Poster image"]} alt="Video poster preview" /> : null}</label><label><span>Status</span><select value={formValues.Status ?? "Published"} onChange={event => setValue("Status", event.target.value)}><option>Published</option><option>Draft</option><option>Hidden</option></select></label><label className="employee-form-wide"><span>Description</span><textarea rows={5} value={formValues.Description ?? ""} onChange={event => setValue("Description", event.target.value)} placeholder="Short review description" /></label></div><div className="employee-form-actions"><button className="employee-secondary-button" type="button" onClick={() => { setEditingVideoReviewId(null); selectFeature("video-review"); }}>Back</button><button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {editingVideoReviewId ? "Update Video Review" : "Add Video Review"}</button></div></section></>;
    }
    if (active.id === "main-gallery") {
      const cards = galleryRows.filter((row, index, list) => list.findIndex(item => item.eventSlug ? item.eventSlug === row.eventSlug : item.url === row.url) === index);
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>Main Gallery Cards</h1><p>Past Conference Gallery cards synchronized from the event website.</p></div><button className="employee-primary-button" type="button" onClick={() => { setEditingGalleryId(null); setFormValues({ Status: "Published" }); selectFeature("add-gallery"); }}><Plus size={15} /> Add Gallery Card</button></div><section className="employee-main-gallery-card"><div className="employee-main-gallery-grid">{cards.map(card => <button type="button" className="employee-main-gallery-item" key={card.eventSlug || card.url} onClick={() => { setSelectedGalleryEvent(card.eventSlug || card.url); setGalleryPage(1); setGallerySearch(""); selectFeature("gallery"); }}><img src={card.image} alt={card.eventTitle || card.title} /><div><strong>{card.eventTitle || card.title}</strong><span>View all photos <ArrowUpRight size={14} /></span></div></button>)}</div></section></>;
    }
    if (active.id === "gallery") {
      const query = gallerySearch.trim().toLowerCase();
      const scopedGallery = selectedGalleryEvent ? galleryRows.filter(row => (row.eventSlug || row.url) === selectedGalleryEvent) : galleryRows;
      const filteredGallery = scopedGallery.filter(row => [row.eventTitle, row.title, row.status].join(" ").toLowerCase().includes(query));
      const totalPages = Math.max(1, Math.ceil(filteredGallery.length / Number(pageSize)));
      const currentPage = Math.min(galleryPage, totalPages);
      const visibleGallery = filteredGallery.slice((currentPage - 1) * Number(pageSize), currentPage * Number(pageSize));
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>Gallery</h1><p>{selectedGalleryEvent ? `All photos for ${filteredGallery[0]?.eventTitle || selectedGalleryEvent}` : "All individual photos from the event website's Photo Gallery (Our Past Events)."}</p></div></div>{notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}</div> : null}<section className="employee-table-card employee-gallery-card"><div className="employee-table-controls"><button className="employee-secondary-button" type="button" onClick={() => { setSelectedGalleryEvent(null); selectFeature("main-gallery"); }}>← Back to Main Gallery Cards</button><strong>Gallery Photos</strong><span>{filteredGallery.length} photos{selectedGalleryEvent ? " in this past conference" : ` across ${new Set(filteredGallery.map(row => row.eventSlug)).size} past conferences`}</span><label className="employee-length-control">Show <select value={pageSize} onChange={event => { setPageSize(event.target.value); setGalleryPage(1); }}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select> entries</label><label className="employee-brochure-search">Search: <input type="search" value={gallerySearch} onChange={event => { setGallerySearch(event.target.value); setGalleryPage(1); }} /></label><button className="employee-primary-button" type="button" onClick={() => { setEditingGalleryId(null); setFormValues({ Status: "Published" }); selectFeature("add-gallery"); }}><Plus size={15} /> Add Photo</button></div><div className="employee-table-wrap"><table><thead><tr><th>S.No</th><th>Past conference</th><th>Photo</th><th>Photo title</th><th>Gallery page</th><th>Status</th><th>Action</th></tr></thead><tbody>{visibleGallery.map(row => <tr key={row.id}><td>{row.serial}</td><td>{row.eventTitle || "Past conference"}</td><td>{row.image ? <img className="employee-gallery-thumb" src={row.image} alt={row.title} /> : "—"}</td><td><strong>{row.title}</strong></td><td><a href={row.url} target="_blank" rel="noreferrer">View gallery</a></td><td><span className="employee-status-pill">{row.status}</span></td><td><div className="employee-row-actions"><button className="employee-row-action" type="button" onClick={() => { setEditingGalleryId(row.id); setFormValues({ Title: row.title, Image: row.image, URL: row.url, Status: row.status }); selectFeature("add-gallery"); }}>Edit</button><button className="employee-row-delete employee-icon-delete" type="button" aria-label={`Delete ${row.title}`} onClick={() => { if (window.confirm(`Delete gallery photo ${row.title}?`)) { setGalleryRows(current => current.filter(item => item.id !== row.id)); setNotice("Gallery photo deleted from this event website."); } }}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table>{visibleGallery.length === 0 ? <div className="employee-empty">No gallery photos match your search.</div> : null}</div><div className="employee-table-footer"><span>Showing {filteredGallery.length ? ((currentPage - 1) * Number(pageSize)) + 1 : 0} to {Math.min(currentPage * Number(pageSize), filteredGallery.length)} of {filteredGallery.length} photos</span><div><button type="button" disabled={currentPage <= 1} onClick={() => setGalleryPage(page => Math.max(1, page - 1))}>Previous</button><button type="button" disabled={currentPage >= totalPages} onClick={() => setGalleryPage(page => Math.min(totalPages, page + 1))}>Next</button></div></div></section></>;
    }
    if (active.id === "add-scientific-session") {
      const setValue = (field: string, value: string) => setFormValues(current => ({ ...current, [field]: value }));
      const title = formValues["Session Title"] ?? "";
      const generatedLink = formValues.Link || scientificSessionUrlFromTitle(title);
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>{editingRow ? "Edit Scientific Session" : "Add New Scientific Session"}</h1><p>{editingRow ? "Update the selected session and keep its website content synchronized." : "Add a scientific session to this event website."}</p></div></div><section className="employee-form-card employee-scientific-session-form"><div className="employee-form-card-heading"><div><h2>{editingRow ? "Edit Scientific Session" : "Add New Scientific Session"}</h2></div></div><div className="employee-form-grid"><label className="employee-form-wide"><span>Session Title</span><input value={title} onChange={event => { const value = event.target.value; setValue("Session Title", value); setValue("Link", scientificSessionUrlFromTitle(value)); }} placeholder="Enter session title" /></label><label className="employee-form-wide"><span>Link (auto-generated)</span><input type="url" value={generatedLink} readOnly /><small className="employee-form-help">The link is generated automatically from the session title.</small></label><label className="employee-form-wide"><span>Session Description</span><textarea rows={4} value={formValues["Session Description"] ?? ""} onChange={event => setValue("Session Description", event.target.value)} placeholder="Short description shown in the session list" /></label><label className="employee-form-wide"><span>Full Session Description</span><textarea rows={9} value={formValues["Full Session Description"] ?? ""} onChange={event => setValue("Full Session Description", event.target.value)} placeholder="Detailed content shown on the individual session page" /></label><label><span>Status</span><select value={formValues.Status ?? "Active"} onChange={event => setValue("Status", event.target.value)}><option>Active</option><option>Inactive</option><option>Hidden</option></select></label></div><div className="employee-form-actions"><button className="employee-secondary-button" type="button" disabled={savingScientificSession} onClick={() => { setEditingRow(null); setEditingContext(null); setFormValues({}); selectFeature("scientific-session-list"); }}>Cancel</button><button className="employee-primary-button" type="button" disabled={savingScientificSession} onClick={saveForm}>{savingScientificSession ? "Saving…" : <><Check size={16} /> {editingRow ? "Update Session" : "Save Session"}</>}</button></div></section></>;
    }
    if (active.id === "add-gallery") {
      const setValue = (field: string, value: string) => setFormValues(current => ({ ...current, [field]: value }));
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>{editingGalleryId ? "Edit Past Conference Gallery" : "Add Past Conference Gallery"}</h1><p>Manage the gallery card shown in Photo Gallery (Our Past Events).</p></div></div><section className="employee-form-card"><div className="employee-form-grid"><label className="employee-form-wide"><span>Past conference / event title</span><input value={formValues.Title ?? ""} onChange={event => setValue("Title", event.target.value)} /></label><label className="employee-form-wide"><span>Gallery image</span><input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setValue("Image", String(reader.result ?? "")); reader.readAsDataURL(file); }} />{formValues.Image ? <img className="employee-gallery-form-preview" src={formValues.Image} alt="Current gallery" /> : null}</label><label className="employee-form-wide"><span>Gallery page URL (auto-generated)</span><input type="url" value={formValues.URL || galleryUrlFromTitle(formValues.Title ?? "")} readOnly /><small className="employee-form-help">This link is created automatically from the past conference title and is attached to the gallery card.</small></label><label><span>Status</span><select value={formValues.Status ?? "Published"} onChange={event => setValue("Status", event.target.value)}><option>Published</option><option>Draft</option><option>Hidden</option></select></label></div><div className="employee-form-actions"><button className="employee-secondary-button" type="button" onClick={() => { setEditingGalleryId(null); selectFeature("gallery"); }}>Back</button><button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {editingGalleryId ? "Update Gallery" : "Add Gallery"}</button></div></section></>;
    }
    if (active.id === "add-testimonial") {
      const setValue = (field: string, value: string) => setFormValues(current => ({ ...current, [field]: value }));
      return <>
        <div className="employee-page-heading employee-feature-heading"><div><h1>{editingTestimonialId ? "Edit Testimonial" : "Add Testimonial"}</h1></div></div>
        <section className="employee-form-card employee-testimonial-form"><div className="employee-form-card-heading"><div><h2>Testimonial</h2></div></div><div className="employee-form-grid"><label><span>Name</span><input value={formValues.Name ?? ""} onChange={event => setValue("Name", event.target.value)} /></label><label><span>Image</span><input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setValue("Image", String(reader.result ?? "")); reader.readAsDataURL(file); }} />{formValues.Image ? <img className="employee-testimonial-form-preview" src={formValues.Image} alt="Current testimonial" /> : null}</label><label><span>Designation</span><input value={formValues.Designation ?? ""} onChange={event => setValue("Designation", event.target.value)} /></label><label className="employee-form-wide"><span>Comment</span><textarea rows={7} value={formValues.Comment ?? ""} onChange={event => setValue("Comment", event.target.value)} /></label><label><span>Status</span><select value={formValues.Status ?? "Active"} onChange={event => setValue("Status", event.target.value)}><option>Active</option><option>Inactive</option></select></label><label><span>Display order / position</span><select value={formValues.Position ?? String(testimonialRows.length + 1)} onChange={event => setValue("Position", event.target.value)}>{testimonialPositionOptions.map(option => <option key={option} value={option}>{/^\d+$/.test(option) ? `Position ${option}` : option}</option>)}</select></label></div><div className="employee-form-actions"><button className="employee-secondary-button" type="button" onClick={() => { setEditingTestimonialId(null); setFormValues({}); selectFeature("testimonials-list"); }}>Back</button><button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {editingTestimonialId ? "Update" : "Add"}</button></div></section>
      </>;
    }
    if (active.id === "conference-sessions") {
      const query = sessionSearch.trim().toLowerCase();
      const visibleSessions = sessionRows.filter(row => (sessionDayFilter === "All days" || row.day === sessionDayFilter) && (sessionStatusFilter === "All statuses" || row.status === sessionStatusFilter) && (!query || [row.day, row.date, row.time, row.title, row.venue, row.speaker].join(" ").toLowerCase().includes(query))).sort((a, b) => { const dayA = scheduleDays.indexOf(a.day); const dayB = scheduleDays.indexOf(b.day); const orderA = dayA < 0 ? Number.MAX_SAFE_INTEGER : dayA; const orderB = dayB < 0 ? Number.MAX_SAFE_INTEGER : dayB; return orderA - orderB || sessionStartMinutes(a.time) - sessionStartMinutes(b.time); });
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>Conference Sessions</h1><p>{eventTitle || "Selected event website schedule"}</p></div></div>{notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}</div> : null}<section className="employee-table-card employee-sessions-card"><div className="employee-table-controls"><strong>Sessions List</strong><span>{visibleSessions.length} of {sessionRows.length} sessions</span><label>Day <select value={sessionDayFilter} onChange={event => setSessionDayFilter(event.target.value)}><option>All days</option>{scheduleDays.map(day => <option key={day}>{day}</option>)}</select></label><label>Status <select value={sessionStatusFilter} onChange={event => setSessionStatusFilter(event.target.value)}><option>All statuses</option><option>Published</option><option>Draft</option><option>Hidden</option></select></label><label className="employee-brochure-search">Search: <input type="search" value={sessionSearch} onChange={event => setSessionSearch(event.target.value)} /></label><button className="employee-primary-button" type="button" onClick={() => { setEditingSessionId(null); setFormValues({ Day: scheduleDays[0] || "Day 1", Status: "Draft" }); selectFeature("add-session"); }}><Plus size={15} /> Add Session</button></div><div className="employee-table-wrap"><table><thead><tr><th>S.No</th><th>Day / Date</th><th>Time</th><th>Session Title</th><th>Venue</th><th>Speaker</th><th>Status</th><th>Action</th></tr></thead><tbody>{visibleSessions.map((row, index) => <tr key={row.id}><td>{index + 1}</td><td>{row.day}<br /><small>{row.date}</small></td><td>{row.time}</td><td><strong>{row.title}</strong></td><td>{row.venue}</td><td>{row.speaker}</td><td><span className="employee-status-pill">{row.status}</span></td><td><div className="employee-row-actions"><button className="employee-row-action" type="button" onClick={() => { setEditingSessionId(row.id); setFormValues({ Day: row.day, Date: row.date, Time: row.time, Title: row.title, Venue: row.venue, Speaker: row.speaker, Status: row.status }); selectFeature("add-session"); }}>Edit</button><button className="employee-row-delete employee-icon-delete" type="button" aria-label={`Delete session ${row.title}`} onClick={() => { if (window.confirm(`Delete session ${row.title}?`)) { const updated = sessionRows.filter(item => item.id !== row.id); setSessionRows(updated); void persistConferenceSessions(updated).then(() => setNotice("Deleted successfully")).catch(() => setNotice("The session could not be deleted. Please try again.")); } }}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table>{visibleSessions.length === 0 ? <div className="employee-empty">No sessions match the selected filters.</div> : null}</div></section></>;
    }
    if (active.id === "add-session") {
      const setValue = (field: string, value: string) => setFormValues(current => ({ ...current, [field]: value }));
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>{editingSessionId ? "Edit Conference Session" : "Add Conference Session"}</h1><p>Changes synchronize to the selected event website schedule.</p></div></div><section className="employee-form-card"><div className="employee-form-grid"><label><span>Day</span><select value={formValues.Day ?? scheduleDays[0] ?? "Day 1"} onChange={event => { if (event.target.value === "__add_day__") { const next = `Day ${scheduleDays.length + 1}`; const label = window.prompt("Enter the next schedule day label", next)?.trim(); if (label && !scheduleDays.includes(label)) { setScheduleDays(current => [...current, label]); setValue("Day", label); } } else { const selectedDay = event.target.value; setValue("Day", selectedDay); const existingDayDate = sessionRows.find(item => item.day === selectedDay && item.date)?.date; if (existingDayDate) setValue("Date", existingDayDate); } }}>{scheduleDays.map(day => <option key={day}>{day}</option>)}<option value="__add_day__">＋ Add another schedule day</option></select><small className="employee-form-help">Ten days are available by default. Use the last option to add another schedule day.</small></label><label><span>Date</span><input type="date" value={sessionDateToInput(formValues.Date ?? "")} onChange={event => setValue("Date", sessionDateToDisplay(event.target.value))} /></label><label><span>Time</span><input list="session-time-options" value={formValues.Time ?? ""} onChange={event => setValue("Time", event.target.value)} placeholder="Select or type 09:00–10:30" /><datalist id="session-time-options"><option value="08:00–09:00" /><option value="09:00–10:30" /><option value="10:30–11:00" /><option value="11:00–12:30" /><option value="13:30–15:00" /><option value="15:00–16:30" /></datalist><small className="employee-form-help">Choose a suggested time or enter a custom time manually.</small></label><label><span>Session title</span><input value={formValues.Title ?? ""} onChange={event => setValue("Title", event.target.value)} /></label><label><span>Venue / room</span><input value={formValues.Venue ?? ""} onChange={event => setValue("Venue", event.target.value)} /></label><label><span>Speaker</span><input value={formValues.Speaker ?? ""} onChange={event => setValue("Speaker", event.target.value)} /></label><label><span>Status</span><select value={formValues.Status ?? "Draft"} onChange={event => setValue("Status", event.target.value)}><option>Draft</option><option>Published</option><option>Hidden</option></select></label></div><div className="employee-form-actions"><button className="employee-secondary-button" type="button" onClick={() => { setEditingSessionId(null); selectFeature("conference-sessions"); }}>Back</button><button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {editingSessionId ? "Update Session" : "Add Session"}</button></div></section></>;
    }
    if (active.id === "past-conference-info") return <><div className="employee-page-heading employee-feature-heading"><div><h1>Past Conference Information</h1><p>Manage the title, text, images, and direct links shown in the event website section.</p></div><button className="employee-primary-button" type="button" onClick={() => { setEditingPastConferenceId(null); setPastConferenceDraftLinks([]); setFormValues({ Status: "Published" }); selectFeature("add-past-conference-info"); }}><Plus size={15} /> Add Information</button></div>{notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={15} /></button></div> : null}<section className="employee-table-card"><div className="employee-table-wrap"><table><thead><tr><th>S.No</th><th>Title</th><th>Text</th><th>Image</th><th>Links</th><th>Status</th><th>Action</th></tr></thead><tbody>{pastConferenceInfo.map((record, index) => <tr key={record.id}><td>{index + 1}</td><td><strong>{record.title}</strong></td><td>{record.text || "—"}</td><td>{record.imageUrl ? <img className="employee-media-thumb" src={record.imageUrl} alt={record.title} /> : "—"}</td><td>{record.links.length ? record.links.map(link => <div key={link.id}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></div>) : "—"}</td><td><span className="employee-status-pill">{record.status}</span></td><td><div className="employee-row-actions"><button className="employee-row-action" type="button" onClick={() => { setEditingPastConferenceId(record.id); setPastConferenceDraftLinks(record.links); setFormValues({ Title: record.title, Text: record.text, "Image URL": record.imageUrl, Status: record.status }); selectFeature("add-past-conference-info"); }}>Edit</button><button className="employee-row-delete employee-icon-delete" type="button" aria-label={`Delete ${record.title}`} onClick={() => { if (window.confirm(`Delete ${record.title}?`)) { const updated = pastConferenceInfo.filter(item => item.id !== record.id); setPastConferenceInfo(updated); void savePastConferenceInfo(updated); } }}><Trash2 size={16} /></button></div></td></tr>)}{pastConferenceInfo.length === 0 ? <tr><td colSpan={7}>No Past Conference Information records. Add one to publish it.</td></tr> : null}</tbody></table></div></section></>;
    if (active.id === "add-past-conference-info") {
      const setValue = (field: string, value: string) => setFormValues(current => ({ ...current, [field]: value }));
      return <><div className="employee-page-heading employee-feature-heading"><div><h1>{editingPastConferenceId ? "Edit Past Conference Information" : "Add Past Conference Information"}</h1><p>These values are saved in the event database and rendered on the subdomain website.</p></div></div>{notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}</div> : null}<section className="employee-form-card"><div className="employee-form-grid"><label><span>Title</span><input value={formValues.Title ?? ""} onChange={event => setValue("Title", event.target.value)} placeholder="Biofuels 2026" /></label><label><span>Image URL or upload</span><input value={formValues["Image URL"] ?? ""} onChange={event => setValue("Image URL", event.target.value)} placeholder="/event-site/uploads/gallery/example.jpg" /></label><label><span>Upload image</span><input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setValue("Image URL", String(reader.result ?? "")); reader.readAsDataURL(file); }} />{formValues["Image URL"] ? <img className="employee-media-form-preview" src={formValues["Image URL"]} alt="Past conference preview" /> : null}</label><label><span>Status</span><select value={formValues.Status ?? "Published"} onChange={event => setValue("Status", event.target.value)}><option>Published</option><option>Draft</option><option>Hidden</option></select></label><label className="employee-form-wide"><span>Text</span><textarea rows={8} value={formValues.Text ?? ""} onChange={event => setValue("Text", event.target.value)} placeholder="Describe this past conference." /></label></div><section className="employee-form-card" style={{ marginTop: 20 }}><div className="employee-form-card-heading"><div><h2>Links</h2><p>Add as many direct links as this record needs.</p></div><button className="employee-secondary-button" type="button" onClick={() => setPastConferenceDraftLinks(current => [...current, { id: `past-link-${Date.now()}`, label: "New link", url: "#" }])}><Plus size={14} /> Add link</button></div>{pastConferenceDraftLinks.map((link, index) => <div className="employee-setting-card" key={link.id}><div className="employee-form-card-heading"><strong>Link {index + 1}</strong><button className="employee-row-delete employee-icon-delete" type="button" onClick={() => setPastConferenceDraftLinks(current => current.filter(item => item.id !== link.id))} aria-label={`Delete ${link.label}`}><Trash2 size={15} /></button></div><label><span>Link name</span><input value={link.label} onChange={event => setPastConferenceDraftLinks(current => current.map(item => item.id === link.id ? { ...item, label: event.target.value } : item))} /></label><label><span>Direct URL</span><input type="url" value={link.url} onChange={event => setPastConferenceDraftLinks(current => current.map(item => item.id === link.id ? { ...item, url: event.target.value } : item))} /></label></div>)}</section><div className="employee-form-actions"><button className="employee-secondary-button" type="button" onClick={() => { setEditingPastConferenceId(null); selectFeature("past-conference-info"); }}>Back</button><button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {editingPastConferenceId ? "Update Information" : "Save Information"}</button></div></section></>;
    }
    if (active.id === "website-preview") return <><div className="employee-page-heading employee-feature-heading"><div><h1>Website Preview</h1><p>{eventTitle || "Imported conference website template used for event subdomains."}</p></div></div><div className="employee-website-standalone-preview"><iframe title="Imported event website preview" src={`/event-site/index.html?event=${eventId}`} onLoad={event => applyWebsiteConfig(eventId, event.currentTarget)} /></div></>;
    if (active.id === "website-editor") return <WebsiteEditor eventId={eventId} eventTitle={eventTitle || username || "Global event website"} initialSectionId={websiteSelectedSection ?? undefined} onBack={() => selectFeature("website-preview")} onHome={() => selectFeature("dashboard")} onSectionSelected={setWebsiteSelectedSection} onSaved={message => setNotice(message)} />;
    const isForm = active.kind === "form" || activeId.startsWith("add-");
    const isSettings = active.kind === "settings";
    const activeFields = fieldSpecs[active.id] ?? (formFields[active.id] ?? settingsFields).map(label => ({ label }));
    const columns = listColumns[active.id] ?? ["Title", "Status", "Updated", "Notes", "Action"];
    const seededRows = ["banner-images", "past-conference-info", "media-partner"].includes(active.id) ? existingWebsiteRows(active.id, eventId) : active.id === "scientific-session-list" ? [] : (rowsByFeature[active.id] ?? []);
    const storedRows = savedRows[active.id] ?? [];
    const normalizedStoredRows = active.id === "scientific-session-list"
      ? storedRows.map(row => {
          const title = row.details?.["Session Title"] || row.title;
          const expectedLink = scientificSessionUrlFromTitle(title);
          const currentLink = row.details?.Link || "";
          const currentSlug = currentLink.split("/").filter(Boolean).pop() || "";
          const expectedSlug = expectedLink.split("/").filter(Boolean).pop() || "";
          return title !== row.title || (currentLink && currentSlug !== expectedSlug)
            ? { ...row, title, details: { ...(row.details ?? {}), Link: expectedLink } }
            : row;
        })
      : storedRows;
    const rows = ["banner-images", "media-partner"].includes(active.id)
      ? (() => {
          const seed = seededRows[0];
          const cleanStored = storedRows.filter(row => row.title !== seed?.title || row.details?.__managedOriginal === "true");
          return [...cleanStored, ...seededRows.filter(item => !cleanStored.some(row => row.title === item.title && row.details?.__managedOriginal === "true"))];
        })()
      : active.id === "scientific-session-list"
        ? (Object.prototype.hasOwnProperty.call(savedRows, "scientific-session-list") ? normalizedStoredRows : seededRows)
        : (storedRows.length ? storedRows : seededRows);
    const rowValue = (row: Row, column: string) => {
      const value = row.details?.[column] ?? (column === "Name" || column === "Name / title" || column === "Event Name" || column === "Title" || column === "Partner" ? row.title : column === "Status" ? row.status : column === "Date" || column === "Updated" ? row.meta : row.note);
      if (active.id === "scientific-session-list" && column === "Description" && value.length > 180) return `${value.slice(0, 180).trimEnd()}…`;
      return value;
    };
    const deletedForActive = new Set(deletedRows[active.id] ?? []);
    const visibleRows = rows.filter(row => !deletedForActive.has(row.title) && !deletedForActive.has(row.details?.Title ?? "") && !deletedForActive.has(row.details?.["Session Title"] ?? "") && !deletedForActive.has(row.details?.Link ?? "") && !deletedForActive.has(row.details?.__scientificSessionSourceTitle ?? ""));
    const filteredRows = visibleRows.filter(row => !search.trim() || JSON.stringify(row).toLowerCase().includes(search.trim().toLowerCase()));
    const genericTotalPages = Math.max(1, Math.ceil(filteredRows.length / Number(pageSize)));
    const genericCurrentPage = Math.min(genericPage, genericTotalPages);
    const paginatedRows = ["banner-images", "media-partner"].includes(active.id)
      ? filteredRows
      : filteredRows.slice((genericCurrentPage - 1) * Number(pageSize), genericCurrentPage * Number(pageSize));
    const renderHeaderSectionEditor = () => {
      const standardFields = activeFields.filter(field => field.label !== "Navbar Menu Items");
      const moveNavbar = (index: number, direction: -1 | 1) => setNavbarItems(current => {
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= current.length) return current;
        const next = [...current];
        [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
        return next;
      });
      const moveQuickLink = (index: number, direction: -1 | 1) => setQuickLinks(current => {
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= current.length) return current;
        const next = [...current];
        [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
        return next;
      });
      return <>
        <div className="employee-settings-grid">
          {standardFields.map(field => <label className="employee-setting-card" key={field.label}>
            <span>{field.label}</span>
            {field.type === "select" ? <select value={formValues[field.label] ?? field.options?.[0] ?? ""} onChange={event => setFormValues(values => ({ ...values, [field.label]: event.target.value }))}>{field.options?.map(option => <option key={option}>{option}</option>)}</select> : field.type === "textarea" ? <textarea rows={4} value={formValues[field.label] ?? ""} onChange={event => setFormValues(values => ({ ...values, [field.label]: event.target.value }))} placeholder={field.placeholder ?? "Enter content"} /> : <input type={field.type ?? "text"} value={field.type === "file" ? undefined : (formValues[field.label] ?? "")} onChange={event => {
              if (field.type === "file") {
                const file = event.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => setFormValues(values => ({ ...values, [field.label]: String(reader.result ?? "") }));
                reader.readAsDataURL(file);
              } else setFormValues(values => ({ ...values, [field.label]: event.target.value }));
            }} placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`} />}
            {field.type === "file" && formValues[field.label] ? <img className="employee-media-form-preview" src={formValues[field.label]} alt={`Current ${field.label}`} /> : null}
          </label>)}
          <button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> Update Header Section</button>
        </div>
        <section className="employee-form-card" style={{ marginTop: 24 }}>
          <div className="employee-form-card-heading"><div><h2>Navbar Menu Items</h2><p>Add, edit, delete, and reorder main menu items and dropdown sub names.</p></div><button className="employee-primary-button" type="button" onClick={() => setNavbarItems(current => [...current, { id: `nav-${Date.now()}`, label: "New menu item", url: "#", children: [] }])}><Plus size={16} /> Add menu item</button></div>
          <div className="employee-form-grid">
            {navbarItems.map((item, index) => <div className="employee-setting-card" key={item.id}>
              <div className="employee-form-card-heading"><strong>Menu item {index + 1}</strong><div className="employee-row-actions"><button className="employee-row-action" type="button" disabled={index === 0} onClick={() => moveNavbar(index, -1)} aria-label="Move menu item up">↑</button><button className="employee-row-action" type="button" disabled={index === navbarItems.length - 1} onClick={() => moveNavbar(index, 1)} aria-label="Move menu item down">↓</button><button className="employee-row-delete employee-icon-delete" type="button" onClick={() => setNavbarItems(current => current.filter(menu => menu.id !== item.id))} aria-label={`Delete ${item.label}`}><Trash2 size={15} /></button></div></div>
              <label><span>Name</span><input value={item.label} onChange={event => setNavbarItems(current => current.map(menu => menu.id === item.id ? { ...menu, label: event.target.value } : menu))} /></label>
              <label><span>URL</span><input value={item.url} onChange={event => setNavbarItems(current => current.map(menu => menu.id === item.id ? { ...menu, url: event.target.value } : menu))} /></label>
              <div className="employee-form-card-heading"><strong>Sub names</strong><button className="employee-secondary-button" type="button" onClick={() => setNavbarItems(current => current.map(menu => menu.id === item.id ? { ...menu, children: [...menu.children, { id: `sub-${Date.now()}`, label: "New sub name", url: "#" }] } : menu))}><Plus size={14} /> Add sub name</button></div>
              {item.children.map((child, childIndex) => <div className="employee-setting-card" key={child.id}>
                <div className="employee-form-card-heading"><strong>Sub name {childIndex + 1}</strong><div className="employee-row-actions"><button className="employee-row-action" type="button" disabled={childIndex === 0} onClick={() => setNavbarItems(current => current.map(menu => { if (menu.id !== item.id) return menu; const children = [...menu.children]; [children[childIndex - 1], children[childIndex]] = [children[childIndex], children[childIndex - 1]]; return { ...menu, children }; }))}>↑</button><button className="employee-row-action" type="button" disabled={childIndex === item.children.length - 1} onClick={() => setNavbarItems(current => current.map(menu => { if (menu.id !== item.id) return menu; const children = [...menu.children]; [children[childIndex], children[childIndex + 1]] = [children[childIndex + 1], children[childIndex]]; return { ...menu, children }; }))}>↓</button><button className="employee-row-delete employee-icon-delete" type="button" onClick={() => setNavbarItems(current => current.map(menu => menu.id === item.id ? { ...menu, children: menu.children.filter(sub => sub.id !== child.id) } : menu))} aria-label={`Delete ${child.label}`}><Trash2 size={14} /></button></div></div>
                <label><span>Name</span><input value={child.label} onChange={event => setNavbarItems(current => current.map(menu => menu.id === item.id ? { ...menu, children: menu.children.map(sub => sub.id === child.id ? { ...sub, label: event.target.value } : sub) } : menu))} /></label>
                <label><span>URL</span><input value={child.url} onChange={event => setNavbarItems(current => current.map(menu => menu.id === item.id ? { ...menu, children: menu.children.map(sub => sub.id === child.id ? { ...sub, url: event.target.value } : sub) } : menu))} /></label>
              </div>)}
            </div>)}
          </div>
        </section>
        <section className="employee-form-card" style={{ marginTop: 24 }}>
          <div className="employee-form-card-heading"><div><h2>Quick Links</h2><p>Edit the title and links shown in the card beside the homepage image.</p></div><button className="employee-primary-button" type="button" onClick={() => setQuickLinks(current => [...current, { id: `quick-${Date.now()}`, label: "New link", url: "#" }])}><Plus size={16} /> Add link</button></div>
          <label><span>Card title</span><input value={quickLinksTitle} onChange={event => setQuickLinksTitle(event.target.value)} /></label>
          <div className="employee-form-grid">
            {quickLinks.map((link, index) => <div className="employee-setting-card" key={link.id}><div className="employee-form-card-heading"><strong>Link {index + 1}</strong><div className="employee-row-actions"><button className="employee-row-action" type="button" disabled={index === 0} onClick={() => moveQuickLink(index, -1)}>↑</button><button className="employee-row-action" type="button" disabled={index === quickLinks.length - 1} onClick={() => moveQuickLink(index, 1)}>↓</button><button className="employee-row-delete employee-icon-delete" type="button" onClick={() => setQuickLinks(current => current.filter(item => item.id !== link.id))} aria-label={`Delete ${link.label}`}><Trash2 size={15} /></button></div></div><label><span>Name</span><input value={link.label} onChange={event => setQuickLinks(current => current.map(item => item.id === link.id ? { ...item, label: event.target.value } : item))} /></label><label><span>URL</span><input value={link.url} onChange={event => setQuickLinks(current => current.map(item => item.id === link.id ? { ...item, url: event.target.value } : item))} /></label></div>)}
          </div>
          <div className="employee-form-actions"><button className="employee-primary-button" type="button" onClick={saveStructuredHeader}><Check size={16} /> Save Navbar & Quick Links</button></div>
        </section>
      </>;
    };
    return (
      <>
        <div className="employee-page-heading employee-feature-heading">
          <div><h1>{active.id === "email-search" ? "Coordinator Email Search" : active.label}</h1></div>
        </div>
        {notice ? <div className="employee-notice" role="status"><Check size={16} /> {notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={15} /></button></div> : null}
        {active.id === "email-search" ? (
          <>
            <section className="employee-email-search-card">
              <div className="employee-email-search-heading">Search email across coordinator records</div>
              <div className="employee-email-search-body"><label><span>Email Address</span><input type="email" value={formValues["Email Address"] ?? ""} onChange={event => setFormValues(values => ({ ...values, "Email Address": event.target.value }))} placeholder="name@example.com" /></label><button className="employee-email-search-button" type="button" onClick={() => setNotice(formValues["Email Address"] ? `Searching all coordinator tables for ${formValues["Email Address"]}.` : "Enter an email address to search.")}><Search size={15} /> Search Email</button><small>Scope: All conferences and all listed tables</small></div>
            </section>
            <section className="employee-search-tables-card"><h2>Search Tables</h2><div>{emailSearchTables.map(table => <span key={table}>{table}</span>)}</div></section>
          </>
        ) : isSettings ? (
          <div className="employee-settings-grid">
            {active.id === "header-section" ? renderHeaderSectionEditor() : activeFields.map(field => <label className="employee-setting-card" key={field.label}>
              <span>{field.label}</span>
              {field.type === "select" ? <select value={formValues[field.label] ?? field.options?.[0] ?? ""} onChange={event => setFormValues(values => ({ ...values, [field.label]: event.target.value }))}>{field.options?.map(option => <option key={option}>{option}</option>)}</select> : field.type === "textarea" ? <textarea rows={4} value={formValues[field.label] ?? ""} onChange={event => setFormValues(values => ({ ...values, [field.label]: event.target.value }))} placeholder={field.placeholder ?? "Enter content"} /> : <input type={field.type ?? "text"} value={field.type === "file" ? undefined : (formValues[field.label] ?? "")} onChange={event => {
                if (field.type === "file") {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setFormValues(values => ({ ...values, [field.label]: String(reader.result ?? "") }));
                  reader.readAsDataURL(file);
                } else {
                  setFormValues(values => ({ ...values, [field.label]: event.target.value }));
                }
              }} placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`} />}
              {field.type === "file" && formValues[field.label] ? <img className="employee-media-form-preview" src={formValues[field.label]} alt={`Current ${field.label}`} /> : null}
            </label>)}
            {active.id !== "header-section" ? <button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {formActionLabels[active.id] ?? "Update"}</button> : null}
          </div>
        ) : isForm ? (
          <div className="employee-form-card">
            <div className="employee-form-grid">{activeFields.map(field => <label key={field.label}><span>{field.label}</span>{field.type === "select" ? <select value={formValues[field.label] ?? field.options?.[0] ?? ""} onChange={event => setFormValues(values => ({ ...values, [field.label]: event.target.value }))}>{field.options?.map(option => <option key={option}>{option}</option>)}</select> : field.type === "textarea" ? <textarea rows={4} value={formValues[field.label] ?? ""} onChange={event => setFormValues(values => ({ ...values, [field.label]: event.target.value }))} placeholder={field.placeholder ?? "Enter description"} /> : <input type={field.type ?? "text"} value={field.type === "file" ? undefined : (formValues[field.label] ?? "")} onChange={event => { if (field.type === "file") { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setFormValues(values => ({ ...values, [field.label]: String(reader.result ?? "") })); reader.readAsDataURL(file); } else setFormValues(values => ({ ...values, [field.label]: event.target.value })); }} placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`} />}{field.type === "file" && formValues[field.label] ? <img className="employee-media-form-preview" src={formValues[field.label]} alt={`Current ${field.label}`} /> : null}</label>)}</div>
            <div className="employee-form-actions"><button className="employee-secondary-button" type="button" onClick={() => selectFeature(formReturnTargets[active.id] ?? "dashboard")}>Back</button><button className="employee-primary-button" type="button" onClick={saveForm}><Check size={16} /> {formActionLabels[active.id] ?? (active.id === "email-search" ? "Search Email" : "Submit")}</button></div>
          </div>
        ) : (
          <div className="employee-table-card">
            <div className="employee-table-controls"><label className="employee-length-control">Show <select value={pageSize} onChange={event => setPageSize(event.target.value)}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select> entries</label><div className="employee-search"><Search size={16} /><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search:" /></div>{createTargetByFeature[active.id] ? <button className="employee-primary-button" type="button" onClick={addRecord}><Plus size={15} /> {getFeature(createTargetByFeature[active.id]).label}</button> : null}</div>
            <div className="employee-table-wrap"><table className={`employee-generic-table employee-${active.id}`}><thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{paginatedRows.map((row, index) => <tr key={`${row.title}-${index}`}>{columns.map(column => <td key={column}>{column === "S.No" ? <span className="employee-serial-cell">{(genericCurrentPage - 1) * Number(pageSize) + index + 1}</span> : column === "Image" || column === "Logo" ? (() => { const source = row.details?.Image || row.details?.["Image URL"] || row.details?.Logo || row.details?.["Logo URL"] || (active.id === "banner-images" ? row.meta : ""); return source ? <img className="employee-media-thumb" src={source} alt="" /> : "—"; })() : column === "Website" ? (row.details?.["Website URL"] || row.note || "—") : column === "Action" ? <div className="employee-row-actions"><button className="employee-row-action" type="button" onClick={() => beginEdit(row)}>{["abstracts", "brochures", "unsubscribe-emails", "representatives", "registrations"].includes(active.id) ? "View" : "Edit"}</button>{createTargetByFeature[active.id] ? <button className="employee-row-delete" type="button" onClick={() => deleteRow(row)}>Delete</button> : null}</div> : column === "Status" ? <span className="employee-status-pill">{rowValue(row, column)}</span> : column === "Name" || column === "Name / title" || column === "Event Name" || column === "Title" ? <strong>{rowValue(row, column)}</strong> : rowValue(row, column)}</td>)}</tr>)}</tbody></table>{filteredRows.length === 0 ? <div className="employee-empty">No records match your search.</div> : null}</div><div className="employee-table-footer"><span>Showing {filteredRows.length ? (genericCurrentPage - 1) * Number(pageSize) + 1 : 0} to {filteredRows.length ? Math.min(genericCurrentPage * Number(pageSize), filteredRows.length) : 0} of {filteredRows.length} entries</span>{!["banner-images", "media-partner"].includes(active.id) ? <div><button type="button" disabled={genericCurrentPage <= 1} onClick={() => setGenericPage(current => Math.max(1, current - 1))}>Previous</button><button type="button" disabled={genericCurrentPage >= genericTotalPages} onClick={() => setGenericPage(current => Math.min(genericTotalPages, current + 1))}>Next</button></div> : null}</div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="employee-app-shell workspace-shell">
      <WorkspaceHeader role="employee" username={username} headerTitle={activeId === "website-editor" ? "Site Settings" : undefined} onHome={() => selectFeature("dashboard")} onOpenNavigation={() => setMobileNav(true)} onSettings={() => selectFeature("theme-settings")} onLogout={onBack} />
      <aside className={`employee-sidebar ${mobileNav ? "employee-sidebar-open" : ""}`}>
        <button type="button" className="employee-mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={17} /></button>
        {activeId === "website-editor" ? <div className="website-config-sidebar-mode"><button type="button" onClick={() => selectFeature("dashboard")}><ArrowLeft size={15} /> Back To Home</button><div className="website-config-menu-list">{websiteConfigMenu.map(item => <button type="button" key={item.id} className={`website-config-menu-item ${websiteSelectedSection === item.id ? "website-config-menu-item-active" : ""}`} onClick={() => { if (item.id === "conference-schedule") { selectFeature("conference-sessions"); return; } if (item.id === "past-conference") { selectFeature("past-conference-info"); return; } if (item.id === "media-partner") { selectFeature("media-partner"); return; } setWebsiteSelectedSection(item.id); window.dispatchEvent(new CustomEvent("velentra:select-section", { detail: { sectionId: item.editorId } })); }}>{item.label}</button>)}</div>{websiteSelectedSection && websiteSectionDetails[websiteSelectedSection] ? <div className="website-config-selected-details"><span>Modify section</span><strong>{websiteSectionDetails[websiteSelectedSection].name}</strong><ul>{websiteSectionDetails[websiteSelectedSection].fields.map(field => <li key={field}><button type="button" onClick={() => window.dispatchEvent(new CustomEvent("velentra:edit-section-field", { detail: { sectionId: websiteConfigMenu.find(item => item.id === websiteSelectedSection)?.editorId ?? websiteSelectedSection, field } }))}>{field}</button></li>)}</ul></div> : null}</div> : <div className="employee-sidebar-scroll">{sections.map(section => { const feature = section.items[0]; const Icon = feature.icon; if (section.direct) return <div className="employee-nav-section" key={section.label}><button type="button" className={`employee-nav-item ${activeId === feature.id ? "employee-nav-item-active" : ""}`} onClick={() => feature.id === "website-editor" ? openWebsiteConfigurationTab() : selectFeature(feature.id)}><Icon size={15} /><span>{feature.label}</span>{activeId === feature.id ? <ChevronRight size={14} className="employee-nav-chevron" /> : null}</button></div>; const isExpanded = expandedSections.has(section.label); const groupActive = section.items.some(item => item.id === activeId); const SectionIcon = section.icon ?? Icon; return <div className="employee-nav-section" key={section.label}><button type="button" className={`employee-nav-item employee-nav-group-toggle ${groupActive ? "employee-nav-item-active" : ""}`} aria-expanded={isExpanded} onClick={() => toggleSection(section.label)}><SectionIcon size={15} /><span>{section.label}</span>{isExpanded ? <ChevronDown size={14} className="employee-nav-chevron" /> : <ChevronRight size={14} className="employee-nav-chevron" />}</button>{isExpanded ? <div className="employee-nav-submenu">{section.items.map(nestedFeature => { const NestedIcon = nestedFeature.icon; return <button type="button" key={nestedFeature.id} className={`employee-nav-item ${activeId === nestedFeature.id ? "employee-nav-item-active" : ""}`} onClick={() => { if (nestedFeature.id === "add-scientific-session") { setEditingRow(null); setEditingContext(null); setFormValues({}); selectFeature(nestedFeature.id); return; } if (siteSettingsIds.includes(nestedFeature.id)) { openSiteSettingsPage(nestedFeature.id); return; } selectFeature(nestedFeature.id); }}><NestedIcon size={15} /><span>{nestedFeature.label}</span>{activeId === nestedFeature.id ? <ChevronRight size={14} className="employee-nav-chevron" /> : null}</button>; })}</div> : null}</div>; })}</div>}
      </aside>
      {mobileNav ? <button className="employee-nav-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileNav(false)} /> : null}
      <main className="employee-main">
        <div className="employee-content">{activeId === "dashboard" ? renderDashboard() : renderFeature()}</div>
        <WorkspaceFooter role="employee" />
      </main>
    </div>
  );
}

function StatCard({ label, value, actionLabel, icon: Icon, tone, action }: { label: string; value: string; actionLabel: string; icon: LucideIcon; tone: "blue" | "green" | "red"; action: () => void }) {
  return <button type="button" className={`employee-stat-card employee-stat-card-${tone}`} onClick={action}><div className="employee-stat-card-top"><div className="employee-stat-icon"><Icon size={19} /></div><div><strong>{value}</strong><span>{label}</span></div></div><div className="employee-stat-card-footer"><span>{actionLabel}</span><ArrowUpRight size={15} /></div></button>;
}
