import "server-only";
import { db } from "./db";
import { clientIp } from "./request";

export async function audit(action: string, target: string, user?: { id: string; name: string } | null) {
  await db.auditLog.create({
    data: { action, target: target.slice(0, 300), userId: user?.id ?? null, userName: user?.name ?? "", ip: await clientIp() },
  });
}
