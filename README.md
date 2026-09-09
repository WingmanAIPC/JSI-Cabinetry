# JSI Cabinetry

Marketing site and kitchen visualizer for [JSI Cabinetry](https://www.jsicabinetry.com/).

- Next.js on Vercel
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

Open [http://localhost:3000](http://localhost:3000). The first account created at `/admin/login` becomes the admin user.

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
