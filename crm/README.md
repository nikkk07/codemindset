# CodeMindset CRM

A small, fast CRM for CodeMindset: leads and follow-ups, clients and projects, quotes and invoices,
tasks, and a client portal. Static React app (Vite) on Cloudflare Workers, data in Supabase.

- Live: https://codemindset-crm.codemindset.workers.dev (later `crm.codemindset.in`)
- Sign-in: Google, invite-only (Settings → Team, or a client's page → Client portal)
- Data rules: row-level security in Supabase. Team sees everything; a client sees only their own
  projects, sent quotes and invoices.

## Develop

```bash
cd crm
npm install
npm run dev        # http://localhost:5173 (add it to Supabase → Auth → Redirect URLs to sign in)
npm run build      # type-check + production build into dist/
```

Pushing to `main` with changes under `crm/` deploys it (Cloudflare Workers Builds, root `/crm`).

## Database

Migrations are in `supabase/migrations/`, applied in order to the Supabase project
`kacexezczxuxdwmmoypg`. Secrets live only in the database (`private.config`) and in Cloudflare /
GitHub secrets, never in this repository.

## Website enquiries

The website's Worker calls `submit_enquiry` with a secret token. If Supabase is unreachable, the
enquiry waits in Cloudflare KV and the hourly job retries it. The same hourly job pings the
database so the free project never pauses.

## Backups (three copies, all free)

| Copy | Where | Kept | Set up |
| --- | --- | --- | --- |
| Nightly, automatic | Cloudflare KV `codemindset-crm-backups` (key `backup:YYYY-MM-DD`) | 14 days | Done |
| Nightly, automatic, encrypted | GitHub Actions → "CRM backup" run → artifact | 30 days | Needs 2 repo secrets |
| Monthly, by hand | CRM → Settings → Download backup → save to Google Drive | Forever | Habit |

Optional: add `NEON_DATABASE_URL` as a repo secret and the GitHub job also keeps 60 days of
backups in a Neon database.

### Get a backup file

- **Cloudflare copy:** Cloudflare dashboard → Storage & Databases → KV → `codemindset-crm-backups`
  → open the latest `backup:` key → copy the value into a file `backup.json`.
- **GitHub copy:** repository → Actions → "CRM backup" → latest run → download the artifact, unzip,
  then decrypt (asks for the backup passphrase):

  ```bash
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in crm-backup-YYYY-MM-DD.json.gz.enc | gunzip > backup.json
  ```

### Restore

Only into an empty CRM (for example a new Supabase project after running the migrations):

1. Supabase dashboard → SQL Editor → new query.
2. Run: `select public.restore_backup($json$ PASTE THE WHOLE backup.json HERE $json$::jsonb);`
3. It answers with what was restored. Team members and clients sign in again with Google; their
   access re-links by email automatically.
