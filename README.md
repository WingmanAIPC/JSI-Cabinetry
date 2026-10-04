# JSI Cabinetry

Marketing site and kitchen visualizer for [JSI Cabinetry](https://www.jsicabinetry.com/).

- Next.js on Vercel
- Rep portal at `/rep` — field dashboard for territory reps (see below)
- Supabase for catalog, leads, dealers, gallery, and visualizer sessions
- Higgsfield Nano Banana 2 for photo-to-renovation generation (`HF_API_KEY` + `HF_API_SECRET`)

## Local

```bash
cp .env.example .env.local
npm install
npm run scrape
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Account creation at `/admin/login` is off unless `ADMIN_ALLOW_SIGNUP=1` is set; with it on, the first account created becomes the admin user. Turn it back off afterwards.

Without Higgsfield Cloud keys, the visualizer still runs using catalog lifestyle images as previews.

## Env

Get these from the dashboards, then paste into `.env.local` **and** Vercel → Project → Settings → Environment Variables (Production, Preview, and Development).

| Variable | What it is | Where to copy it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | [Supabase](https://supabase.com/dashboard) → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / anon key | Same page → Project API keys → `anon` `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role (secret) | Same page → `service_role` `secret`. Never prefix with `NEXT_PUBLIC_`. |
| `HF_API_KEY` | Higgsfield **API Key ID** | [cloud.higgsfield.ai](https://cloud.higgsfield.ai) → API Keys |
| `HF_API_SECRET` | Higgsfield **API Secret Key** | Same page. Shown once — store it. |
| `HF_CREDENTIALS` | Optional combined form | `API_KEY_ID:API_SECRET_KEY` if you prefer one field instead of the two above |
| `HF_IMAGE_MODEL` | Image model id | Leave as `nano_banana_2` unless Cloud says otherwise |

Do not put Higgsfield or service-role values in `NEXT_PUBLIC_` variables.

## Rep portal

`/rep` is the signed-in dashboard for territory reps: today's route, accounts, quote pipeline, order tracking, service claims, website leads, and field tools (estimator, stock and lead times, door finder with sample orders).

**Who gets in.** Sign-in is Supabase Auth, handled entirely on the server. Access comes from `app_metadata` on the user (writable only with the service role):

| `app_metadata` | Effect |
| --- | --- |
| `{"jsi_role": "rep", "jsi_rep_id": "rep-ne"}` | A rep, limited to that rep's territory |
| `{"jsi_role": "manager"}` | Every territory |

Site admins (the `admins` table) are treated as managers. A signed-in user with neither sees a "no access" screen and no data.

**Giving someone access.** An administrator adds the person's email at `/admin/access` and picks rep (with a territory) or manager. That creates the Supabase Auth user and writes the role above; no password is set for them. On the portal's sign-in page the person enters their email, leaves the password blank, and receives a one-time code by email. Entering it lets them choose their own password. The same steps reset a forgotten one. This needs a one-time setup in the Supabase dashboard (the email template must carry the code, and a real SMTP sender must be connected); the steps are in `supabase/README.md`.

**Data.** The portal reads through `src/lib/rep/data.ts`, which scopes every query to the caller's territory. It is currently backed by the sample book in `src/lib/rep/fixtures.ts` (fictional dealers and figures); writes are validated and audited but not persisted until rep tables exist. Live website leads come from the real `leads` table for managers.

**Local preview without an account.** Under `next dev` only:

```bash
REP_DEV_IDENTITY=manager npm run dev        # all territories
REP_DEV_IDENTITY=rep:rep-ne npm run dev     # one rep's book
```

The flag is ignored by production builds and on Vercel.

**Security controls** live in `src/proxy.ts` (auth gate, per-request CSP nonce), `src/lib/security/` (headers, rate limits, audit events, redirect validation) and `src/lib/rep/session.ts` (role and second-factor checks). Optional env: `AUDIT_SALT` (salt for fingerprinted identifiers in audit events).
