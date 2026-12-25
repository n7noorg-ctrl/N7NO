// Creates (or resets the password of) a staff account.
//   npm run create-admin -- "Full Name" name@example.org
// The password is asked for on the terminal and never stored in shell history.

import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { checkPasswordPolicy, hashPassword } from "../lib/server/password";

try {
  process.loadEnvFile(".env");
} catch {}

async function main() {
  const [name, rawEmail] = process.argv.slice(2);
  const email = (rawEmail ?? "").trim().toLowerCase();
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    console.error('Usage: npm run create-admin -- "Full Name" name@example.org');
    process.exit(1);
  }
  const password = process.env.ADMIN_PASSWORD ?? (await ask("Password (at least 12 characters): "));
  const problem = checkPasswordPolicy(password, email);
  if (problem) {
    console.error(problem === "short" ? "The password must be at least 12 characters." : "That password is too easy to guess.");
    process.exit(1);
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL! }) });
  const passwordHash = await hashPassword(password);
  await db.user.upsert({
    where: { email },
    create: { name, email, passwordHash },
    update: { name, passwordHash, active: true, passwordChangedAt: new Date() },
  });
  await db.$disconnect();
  console.log(`Staff account ready: ${email}`);
}

async function ask(question: string) {
  const rl = createInterface({ input: stdin, output: stdout, terminal: true });
  const answer = await rl.question(question);
  rl.close();
  return answer;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
