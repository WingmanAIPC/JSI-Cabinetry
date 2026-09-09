# JSI Cabinetry

Marketing site and kitchen visualizer for [JSI Cabinetry](https://www.jsicabinetry.com/).

- Next.js on Vercel
- Supabase for catalog, leads, dealers, gallery, and visualizer sessions
- Higgsfield Nano Banana 2 for photo-to-renovation generation (`HF_CREDENTIALS`)

## Local

```bash
cp .env.example .env.local
npm install
npm run scrape
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first account created at `/admin/login` becomes the admin user.

Without `HF_CREDENTIALS`, the visualizer still runs using catalog lifestyle images as previews. Create Cloud keys at [cloud.higgsfield.ai](https://cloud.higgsfield.ai) (`key_id:secret`).

## Env

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
HF_CREDENTIALS=
HF_IMAGE_MODEL=nano_banana_2
```
