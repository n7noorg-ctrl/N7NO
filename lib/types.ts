export type Locale = "ar" | "en";
export type L = { ar: string; en: string };

export type Kind = "news" | "programs" | "events" | "publications" | "pages";
export type Status = "draft" | "scheduled" | "published" | "archived";

export type FieldType = "text" | "number" | "select" | "checkbox" | "date";

export interface FormField {
  id: string;
  label: L;
  type: FieldType;
  required: boolean;
  /** One option per entry, used by "select" fields. */
  options: L[];
}

/** Rich text as stored by the editor (a restricted ProseMirror/Tiptap JSON document). */
export interface DocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
}
export type Doc = { type: "doc"; content?: DocNode[] };
export type RichL = { ar: Doc | null; en: Doc | null };

export interface Item {
  id: string;
  kind: Kind;
  slug: string;
  title: L;
  summary: L;
  body: RichL;
  category: L;
  /** Media id; empty means the generated cover is used. */
  image: string;
  status: Status;
  /** Shown first in the homepage sections. */
  featured: boolean;
  /** ISO time; used when status is "scheduled". */
  publishAt: string;
  /** Status to return to when restored from the archive. */
  archivedFrom?: Status | null;
  createdAt: string;
  updatedAt: string;

  // Events
  startsAt?: string;
  endsAt?: string;
  venue?: L;
  onlineUrl?: string;
  capacity?: number | null;
  deadline?: string | null;
  registrationOpen?: boolean;
  fields?: FormField[];

  // Publications: media id of the downloadable file.
  file?: string;
}

export interface Participant {
  id: string;
  name: string;
  /** Digits only, up to 15; unique across participants. */
  phone: string;
  createdAt: string;
}

export interface Registration {
  id: string;
  eventId: string;
  participantId: string;
  answers: Record<string, string | boolean>;
  status: "confirmed" | "cancelled";
  source: "web" | "admin";
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export interface Media {
  id: string;
  kind: "image" | "file";
  name: string;
  url: string;
  mime: string;
  bytes: number;
  width: number | null;
  height: number | null;
  alt: L;
  createdAt: string;
}

export interface Stat {
  id: string;
  value: number;
  suffix: string;
  label: L;
}

/** A header menu entry: a site path such as "/about" or "/p/volunteer", or a full https:// address. */
export interface NavLink {
  id: string;
  label: L;
  href: string;
}

export interface Settings {
  orgName: L;
  tagline: L;
  heroTitle: L;
  heroSubtitle: L;
  aboutIntro: L;
  aboutBody: L;
  mission: L;
  vision: L;
  values: { id: string; title: L; text: L }[];
  stats: Stat[];
  address: L;
  hours: L;
  phone: string;
  email: string;
  facebook: string;
  x: string;
  instagram: string;
  footerNote: L;
  defaultLocale: Locale;
  nav: NavLink[];
}

export interface AuditEntry {
  id: string;
  at: string;
  user: string;
  action: string;
  target: string;
}

/** Everything the admin panel works with, loaded on the server for a signed-in user. */
export interface Db {
  items: Item[];
  participants: Participant[];
  registrations: Registration[];
  users: User[];
  media: Media[];
  settings: Settings;
  audit: AuditEntry[];
}
