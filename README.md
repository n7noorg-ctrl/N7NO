# Nahnu Foundation — website and admin panel

Bilingual (Arabic / English) public website with event registration, and a staff admin panel to manage all content.

- **Stack:** Next.js 16 (App Router), React 19, Tailwind CSS 4, PostgreSQL with Prisma 7, Zod, Tiptap (rich text).
- **Hosting (free plans, owned by Nahnu):** Netlify (site), Neon (database), Cloudinary (images and files), Cloudflare Turnstile (spam check), Resend (password reset email), GitHub (code and nightly backups).
- The account set-up for Nahnu is described in `../nahnu_services_setup.md`.

## Run it locally

Needs Node 22 and a PostgreSQL database.

```bash
cp .env.example .env          # then fill in DATABASE_URL, DIRECT_URL, ADMIN_PATH and the Turnstile test keys
npm install
npx prisma migrate deploy
SEED_SAMPLE_REGISTRATIONS=1 npm run db:seed   # sample content (+ sample registrations)
npm run create-admin -- "Your Name" you@example.org
npm run dev
```

Public site: http://localhost:3000/ar and /en. Admin panel: `http://localhost:3000/ar/<ADMIN_PATH>/login`.

Without Cloudinary keys, uploads are stored in `./.local-uploads`. Without Resend keys, password reset links are printed in the terminal.

## How it fits together

| Path | What |
|---|---|
| `app/[locale]/(site)/` | Public pages. Each `page.tsx` loads data on the server; `view.tsx` holds the interface. Pages are cached and rebuilt at most once a minute, and immediately after any change in the admin panel. |
| `app/[locale]/admin/` | Admin panel. Served only at the private address; `/ar/admin` answers "not found" (see `proxy.ts`). |
| `lib/actions/` | Server actions: `auth.ts` (sign in, sign out, password reset), `admin.ts` (every admin change), `register.ts` (public registration). |
| `lib/server/` | Database access, sessions, password hashing, rate limits, spam check, storage, email. Never sent to the browser. |
| `lib/richtext.tsx` | Rich text is stored as editor JSON and rendered to React elements, never as raw HTML. |
| `prisma/` | Schema, migrations, seed and sample content. |
| `lib/dict.ts` | All interface text in both languages. |

### Registration rules

- Name and phone are required; phone is digits only, up to 15. A person is identified by phone number.
- One confirmed registration per phone per event, enforced by a database index as well as in code. A second attempt shows "already registered".
- Registration closes on its own at capacity, at the deadline, or when the event has ended; staff can also close it by hand. Staff may add someone while it is closed, but never beyond capacity.
- Simultaneous registrations for the last seat are handled by locking the event row.

### Admin security

- **Private address:** the panel is at `/<locale>/<ADMIN_PATH>/…`. Nothing on the public site links to it, and `robots.txt` does not mention it.
- **Brute force:** after 5 wrong passwords for one email in 15 minutes, that email is locked for the rest of the 15 minutes; one IP address may try 30 times in 15 minutes. Every attempt needs the Turnstile check and takes about a second. Responses do not reveal whether an email exists.
- **Passwords:** at least 12 characters, hashed with scrypt. Changing a password, or resetting it by email link, signs that account out everywhere.
- **Sessions:** a random token in an `HttpOnly`, `Secure`, `SameSite=Strict`, `__Host-` cookie; only its SHA-256 is stored. Signed out after 30 minutes idle or 12 hours in total. Deactivating an account ends its sessions.
- **Every admin server action checks the session first**, because server actions can be called directly.
- **Headers:** Content-Security-Policy, HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy; admin pages are `no-store` and `noindex`.
- **Activity log:** sign-ins, lockouts, password resets, exports, deletions and participant erasures (an erasure does not record the person's name).

## Deploy to Netlify

1. Push this repository to Nahnu's private GitHub repository.
2. In Neon, run the migrations once from your machine: `DIRECT_URL=<direct url> npx prisma migrate deploy`, then `npm run db:seed` and `npm run create-admin -- "Name" email` for each of the two staff accounts.
3. In Netlify, create a site from the GitHub repository (`netlify.toml` sets the build). Add every variable from `.env.example` under Site configuration → Environment variables, with real values. Turn off deploy previews (Netlify → Build & deploy), so only production builds use credits and touch the database.
4. Deploy. Production deploys run `prisma migrate deploy` first.
5. Send the staff their admin address: `https://<site>/ar/<ADMIN_PATH>/login`.

When the domain arrives: add it in Netlify, add it to the Turnstile widget's hostnames, verify it in Resend (then set `RESEND_API_KEY` and `MAIL_FROM`), set `SITE_URL` to the domain and `SITE_INDEXABLE=true`, and redeploy.

## Backups

`.github/workflows/backup.yml` dumps the database every night at 03:30 Libya time, encrypts it with AES-256, and keeps it 30 days as a GitHub Actions artifact. It needs two repository secrets: `DIRECT_URL` and `BACKUP_PASSPHRASE` (a long random passphrase that Nahnu also keeps somewhere safe offline; without it the backups cannot be opened).

Restore (tested):

```bash
# Download the artifact from GitHub → Actions → the backup run, then:
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in nahnu-<date>.dump.enc -out nahnu.dump -pass pass:'<BACKUP_PASSPHRASE>'
pg_restore --clean --if-exists --no-owner --no-privileges -d "<DIRECT_URL of the target database>" nahnu.dump
```

Restore into a new, empty Neon branch or database first and check it, before restoring over the live one. Images and files are not in the database backup; they stay in Cloudinary.

## Free plan limits to watch

- **Netlify:** 300 credits a month. A production deploy costs 15; bandwidth costs 20 per GB. Images and files are served from Cloudinary to keep bandwidth low. When credits run out, the site is paused until the next month.
- **Neon:** 1 GB of storage, 100 compute-hours a month.
- **Cloudinary:** 25 credits a month for storage, bandwidth and image resizing together.
- **Resend:** 100 emails a day.
