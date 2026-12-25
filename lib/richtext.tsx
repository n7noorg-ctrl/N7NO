import type { ReactNode } from "react";
import type { Doc, DocNode } from "./types";

// Rich text is stored as editor JSON and rendered to React elements here, never as raw HTML,
// so nothing a staff member pastes can run as script on the public site.

const BLOCKS = new Set(["paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "horizontalRule", "hardBreak", "text"]);
const MARKS = new Set(["bold", "italic", "underline", "strike", "link"]);
const MAX_NODES = 20_000;

export function safeHref(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v) || /^\/(?!\/)/.test(v)) return v.slice(0, 2000);
  return null;
}

/** Keeps only the node types, marks and attributes the site knows how to show. */
export function sanitizeDoc(input: unknown): Doc | null {
  if (!input || typeof input !== "object" || (input as Doc).type !== "doc") return null;
  let budget = MAX_NODES;

  const clean = (node: unknown): DocNode | null => {
    if (--budget < 0 || !node || typeof node !== "object") return null;
    const n = node as DocNode;
    if (!BLOCKS.has(n.type)) return null;
    if (n.type === "text") {
      if (typeof n.text !== "string" || !n.text) return null;
      const marks = (n.marks ?? [])
        .filter((m) => m && MARKS.has(m.type))
        .map((m) => {
          if (m.type !== "link") return { type: m.type };
          const href = safeHref(m.attrs?.href);
          return href ? { type: "link", attrs: { href } } : null;
        })
        .filter((m): m is { type: string; attrs?: { href: string } } => !!m);
      return { type: "text", text: n.text.slice(0, 50_000), ...(marks.length ? { marks } : {}) };
    }
    const out: DocNode = { type: n.type };
    if (n.type === "heading") {
      const level = Number(n.attrs?.level);
      out.attrs = { level: level === 3 ? 3 : 2 };
    }
    if (n.type === "orderedList" && Number(n.attrs?.start) > 1) out.attrs = { start: Math.floor(Number(n.attrs?.start)) };
    if (Array.isArray(n.content)) {
      const children = n.content.map(clean).filter((c): c is DocNode => !!c);
      if (children.length) out.content = children;
    }
    return out;
  };

  const content = Array.isArray(input && (input as Doc).content)
    ? ((input as Doc).content ?? []).map(clean).filter((c): c is DocNode => !!c)
    : [];
  return budget < 0 ? null : { type: "doc", content };
}

/** Plain text (paragraphs separated by blank lines) to a document. */
export function textToDoc(text: string): Doc | null {
  const paras = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!paras.length) return null;
  return { type: "doc", content: paras.map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] })) };
}

/** The document's text, for search, previews and description tags. */
export function docToText(doc: Doc | null | undefined): string {
  if (!doc) return "";
  const parts: string[] = [];
  const walk = (n: DocNode) => {
    if (n.type === "text" && n.text) parts.push(n.text);
    if (n.type === "hardBreak") parts.push("\n");
    n.content?.forEach(walk);
    if (n.type === "paragraph" || n.type === "heading" || n.type === "listItem") parts.push("\n\n");
  };
  doc.content?.forEach(walk);
  return parts.join("").replace(/\n{3,}/g, "\n\n").trim();
}

export function isEmptyDoc(doc: Doc | null | undefined) {
  return !docToText(doc);
}

function renderText(node: DocNode, key: number): ReactNode {
  let el: ReactNode = node.text;
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") el = <strong>{el}</strong>;
    else if (mark.type === "italic") el = <em>{el}</em>;
    else if (mark.type === "underline") el = <u>{el}</u>;
    else if (mark.type === "strike") el = <s>{el}</s>;
    else if (mark.type === "link") {
      const href = safeHref(mark.attrs?.href);
      if (href) {
        const external = /^https?:/i.test(href);
        el = (
          <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>
            {el}
          </a>
        );
      }
    }
  }
  return <span key={key}>{el}</span>;
}

function renderNode(node: DocNode, key: number): ReactNode {
  const kids = node.content?.map(renderNode);
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      return <p key={key}>{kids}</p>;
    case "heading":
      return node.attrs?.level === 3 ? <h3 key={key}>{kids}</h3> : <h2 key={key}>{kids}</h2>;
    case "bulletList":
      return <ul key={key}>{kids}</ul>;
    case "orderedList":
      return (
        <ol key={key} start={typeof node.attrs?.start === "number" ? node.attrs.start : undefined}>
          {kids}
        </ol>
      );
    case "listItem":
      return <li key={key}>{kids}</li>;
    case "blockquote":
      return <blockquote key={key}>{kids}</blockquote>;
    case "horizontalRule":
      return <hr key={key} />;
    case "hardBreak":
      return <br key={key} />;
    default:
      return null;
  }
}

export function RichText({ doc, className = "" }: { doc: Doc | null | undefined; className?: string }) {
  if (!doc?.content?.length) return null;
  return <div className={`prose-x text-lg leading-9 text-ink/85 ${className}`}>{doc.content.map(renderNode)}</div>;
}
