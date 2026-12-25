// Loads the starting content: site settings and sample news, programmes, events, publications and pages.
// Run once on an empty database:  npx prisma db seed
// Add sample participants and registrations (development only):  SEED_SAMPLE_REGISTRATIONS=1 npx prisma db seed

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../lib/generated/prisma/client";
import { DEFAULT_SETTINGS } from "../lib/defaults";
import { sample } from "./sample-content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL! }) });
const date = (s?: string | null) => (s ? new Date(s) : null);

async function main() {
  await db.setting.upsert({
    where: { id: 1 },
    create: { id: 1, data: DEFAULT_SETTINGS as unknown as Prisma.InputJsonValue },
    update: {},
  });

  for (const it of sample.items) {
    const data = {
      kind: it.kind,
      slug: it.slug,
      title: it.title,
      summary: it.summary,
      body: it.body as unknown as Prisma.InputJsonValue,
      category: it.category,
      status: it.status,
      publishAt: date(it.publishAt) ?? (it.status === "published" ? date(it.createdAt) : null),
      createdAt: new Date(it.createdAt),
      ...(it.kind === "events"
        ? {
            startsAt: date(it.startsAt),
            endsAt: date(it.endsAt),
            venue: it.venue,
            onlineUrl: it.onlineUrl || null,
            capacity: it.capacity ?? null,
            deadline: date(it.deadline),
            registrationOpen: it.registrationOpen ?? true,
            fields: (it.fields ?? []) as unknown as Prisma.InputJsonValue,
          }
        : {}),
    };
    await db.item.upsert({ where: { id: it.id }, create: { id: it.id, ...data }, update: {} });
  }

  if (process.env.SEED_SAMPLE_REGISTRATIONS === "1") {
    for (const p of sample.participants) {
      await db.participant.upsert({ where: { id: p.id }, create: { id: p.id, name: p.name, phone: p.phone, createdAt: new Date(p.createdAt) }, update: {} });
    }
    for (const r of sample.registrations) {
      await db.registration.upsert({
        where: { id: r.id },
        create: {
          id: r.id,
          eventId: r.eventId,
          participantId: r.participantId,
          answers: r.answers,
          status: r.status,
          source: r.source,
          createdAt: new Date(r.createdAt),
        },
        update: {},
      });
    }
  }
  console.log(`Seeded settings and ${sample.items.length} content items.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
