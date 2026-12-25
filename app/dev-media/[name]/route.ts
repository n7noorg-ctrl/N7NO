import { readFile } from "node:fs/promises";
import path from "node:path";
import { LOCAL_DIR } from "@/lib/server/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

/** Serves uploads stored on disk during development. Production files are served by Cloudinary. */
export async function GET(_req: Request, ctx: RouteContext<"/dev-media/[name]">) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const name = path.basename((await ctx.params).name);
  try {
    const data = await readFile(path.join(LOCAL_DIR, name));
    const ext = name.split(".").pop() ?? "";
    return new Response(data, { headers: { "Content-Type": TYPES[ext] ?? "application/octet-stream" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
