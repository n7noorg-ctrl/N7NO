"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Underline, Undo2, type LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { safeHref } from "@/lib/richtext";
import type { Doc, RichL } from "@/lib/types";

function Toolbar({ editor }: { editor: Editor }) {
  const { t } = useLocale();
  const r = t.a.rich;
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
    }),
  });

  const setLink = () => {
    const current = editor.getAttributes("link").href as string | undefined;
    const value = window.prompt(r.linkPrompt, current ?? "https://");
    if (value === null) return;
    const href = safeHref(value);
    if (!value.trim() || !href) editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };

  const buttons: { icon: LucideIcon; label: string; active?: boolean; run: () => void }[] = [
    { icon: Heading2, label: r.h2, active: state.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { icon: Heading3, label: r.h3, active: state.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { icon: Bold, label: r.bold, active: state.bold, run: () => editor.chain().focus().toggleBold().run() },
    { icon: Italic, label: r.italic, active: state.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { icon: Underline, label: r.underline, active: state.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { icon: Link2, label: r.link, active: state.link, run: setLink },
    { icon: List, label: r.bullet, active: state.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { icon: ListOrdered, label: r.ordered, active: state.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { icon: Quote, label: r.quote, active: state.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { icon: Minus, label: r.rule, run: () => editor.chain().focus().setHorizontalRule().run() },
    { icon: Undo2, label: r.undo, run: () => editor.chain().focus().undo().run() },
    { icon: Redo2, label: r.redo, run: () => editor.chain().focus().redo().run() },
  ];

  return (
    <div className="flex flex-wrap gap-0.5 border-b border-line bg-mist/70 p-1.5">
      {buttons.map((b) => (
        <button
          key={b.label}
          type="button"
          title={b.label}
          aria-label={b.label}
          aria-pressed={b.active}
          onMouseDown={(e) => e.preventDefault()}
          onClick={b.run}
          className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${b.active ? "bg-brand text-white" : "text-ink hover:bg-white"}`}
        >
          <b.icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}

function OneEditor({ value, onChange, dir, label }: { value: Doc | null; onChange: (doc: Doc) => void; dir: "rtl" | "ltr"; label: string }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto", "tel"] },
      }),
    ],
    content: value ?? undefined,
    immediatelyRender: false,
    editorProps: {
      attributes: { dir, "aria-label": label, class: "prose-x rich-editor min-h-48 px-4 py-3 text-[0.95rem] leading-8 outline-none" },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON() as Doc),
  });
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:border-brand">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

/** The body of an item, edited side by side in Arabic and English. */
export function BiRich({ label, value, onChange }: { label: string; value: RichL; onChange: (value: RichL) => void }) {
  const { t } = useLocale();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{label}</legend>
      <div className="grid gap-3 xl:grid-cols-2">
        <OneEditor dir="rtl" label={`${label} (${t.a.content.arabic})`} value={value.ar} onChange={(ar) => onChange({ ...value, ar })} />
        <OneEditor dir="ltr" label={`${label} (${t.a.content.english})`} value={value.en} onChange={(en) => onChange({ ...value, en })} />
      </div>
    </fieldset>
  );
}
