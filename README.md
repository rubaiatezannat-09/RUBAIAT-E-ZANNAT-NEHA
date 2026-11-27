# ComfortCare – Wearable Period Care

> **Tagline:** Comfort, Confidence and Care in Every Period.  
> **Market & Currency:** Bangladesh · BDT (`৳`) · Cash on delivery (demo)

ComfortCare is an inclusive wearable period care storefront built with **React, TypeScript, Vite, Tailwind CSS, Vercel Serverless Functions (`/api`), and Supabase (PostgreSQL + Auth + Row Level Security)**.

> **Important Note on Placeholders:** All seed prices in `supabase/seed.sql` and `src/content/demoCatalog.ts`, delivery fees (`৳80`), garment measurements, fabric composition notes, and store policies in `src/content/siteContent.ts` are **placeholders marked "to be confirmed"** until your final production and courier details in Bangladesh are finalised.

---

## Project Structure

- `/api/*` — Vercel Serverless Functions (TypeScript + Zod validation + Supabase JWT verification + server-side BDT totals)
- `/supabase/schema.sql` — PostgreSQL tables, indexes, constraints, auto-profile trigger, and Row Level Security policies
- `/supabase/seed.sql` — Starter Kit, Period Shorts, and Replacement Pads seed catalog (placeholder BDT pricing)
- `/src/content/siteContent.ts` — Central editable file for brand copy, FAQs, policies, and "to be confirmed" placeholders
- `/src/content/productMedia.ts` — Central image registry documenting where to swap in real product photography
- `/src/shared/types.ts` — Shared TypeScript types for frontend and backend

---

## Demo Preview vs. Connected Database

- **Without Supabase environment variables:** The website automatically runs in **Demo preview** mode with a clear banner (`Demo preview: sample data, not connected to a database.`), using browser storage strictly for preview cart, wishlist, and demo checkout testing.
- **With Supabase environment variables configured:** All products, carts, wishlists, profiles, orders, contact messages, and newsletter signups persist in PostgreSQL through `/api/*` with Row Level Security enforced.

---

## Beginner-Friendly Setup Guide (Click-by-Click)

### Step 1: Create Your Supabase Project
1. Go to [supabase.com](https://supabase.com) and click **Start your project** (sign in with GitHub if prompted).
2. Click **New project**.
3. Choose your organization, enter **Name** (e.g. `comfortcare`), set a strong **Database Password** (save it somewhere safe), choose a nearby **Region** (e.g. Singapore), and click **Create new project**.
4. Wait ~1–2 minutes until the project dashboard finishes provisioning.

### Step 2: Create the Database Tables & Seed Products
1. In the left sidebar of your Supabase project, click **SQL Editor**.
2. Click **+ New query**.
3. Open `supabase/schema.sql` from this repository, copy the entire file, paste it into the SQL Editor, and click **Run** (bottom right). You should see `Success. No rows returned`.
4. Click **+ New query** again.
5. Open `supabase/seed.sql`, copy the entire file, paste it into the SQL Editor, and click **Run**.

### Step 3: Enable Anonymous Guest Sign-Ins
1. In the left sidebar, click **Authentication**.
2. Under **Configuration**, click **Sign In / Providers** (or **Settings** → **Auth Providers**).
3. Scroll to **User Signups** and toggle **Allow anonymous sign-ins** to **ON**.
4. Click **Save**.
*(This makes the **Continue as Guest** button work immediately so visitors can test the cart, wishlist, and demo checkout without registering.)*

### Step 4: Copy Your Supabase URL and API Keys
1. In the left sidebar, click **Project Settings** (gear icon at the bottom), then click **API** (or **Data API** / **API Keys**).
2. Copy and save these three values:
   - **Project URL** (looks like `https://abcdefghijk.supabase.co`) → used for `VITE_SUPABASE_URL` and `SUPABASE_URL`.
   - **anon / public** key → used for `VITE_SUPABASE_ANON_KEY`.
   - **service_role** secret key (click **Reveal**) → used **only** for `SUPABASE_SERVICE_ROLE_KEY` on the server. **Never put the `service_role` key in any `VITE_` variable or commit it to GitHub.**

### Step 5: Upload Files to GitHub
1. Go to [github.com](https://github.com) and click **New** (or **+** → **New repository**).
2. Name it `comfortcare-web` and click **Create repository**.
3. Upload all files from this project (`api/`, `src/`, `supabase/`, `index.html`, `package.json`, `vercel.json`, etc.) or push via Git. Make sure you do **not** upload a `.env` file with real keys.

### Step 6: Deploy to Vercel & Add Environment Variables
1. Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New...** → **Project**.
2. Click **Import** next to your `comfortcare-web` repository.
3. Expand **Environment Variables** and add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase `anon` key
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase `service_role` key
   - `VITE_ENABLE_GOOGLE_LOGIN` = `false` (keep `false` until Step 7 is complete)
4. Click **Deploy**.
5. Once deployed, copy your live Vercel URL (e.g. `https://comfortcare-web.vercel.app`).
6. Go back to **Supabase** → **Authentication** → **URL Configuration**:
   - Set **Site URL** to your Vercel URL (e.g. `https://comfortcare-web.vercel.app`).
   - Under **Redirect URLs**, click **Add URL** and add `https://comfortcare-web.vercel.app/**`.
   - Click **Save**.

### Step 7: Optional — Set Up "Continue with Google" Login
1. In Supabase, go to **Authentication** → **Sign In / Providers** → **Google**.
2. Copy the **Callback URL (for OAuth)** shown by Supabase (looks like `https://YOUR_PROJECT.supabase.co/auth/v1/callback`).
3. Go to [console.cloud.google.com](https://console.cloud.google.com):
   - Create or select a project.
   - Go to **APIs & Services** → **OAuth consent screen** → choose **External** → fill in App name (`ComfortCare`) and your email → Save.
   - Go to **APIs & Services** → **Credentials** → **+ Create Credentials** → **OAuth client ID**.
   - Choose **Web application**, under **Authorized redirect URIs** click **+ ADD URI**, paste the Supabase Callback URL, and click **Create**.
   - Copy the **Client ID** and **Client Secret**.
4. Return to **Supabase** → **Authentication** → **Sign In / Providers** → **Google**:
   - Enable Google, paste the **Client ID** and **Client Secret**, and click **Save**.
5. In **Vercel** → your project → **Settings** → **Environment Variables**, update `VITE_ENABLE_GOOGLE_LOGIN` to `true`, then go to **Deployments** → **Redeploy**.

### Step 8: Verify Your Live Site
- Visit `/shop` and verify the 3 product groups load from Supabase.
- Click **Continue as Guest** on `/auth`, add an item to cart, refresh the page, and confirm the item persists.
- Complete **Cash on delivery (demo)** checkout and confirm your order appears under `/profile` Order History.

---

## Swapping in Real Product Photography Later
1. Replace or add photos inside `public/images/` or `src/assets/images/`.
2. Update the paths and `alt` descriptions in `src/content/productMedia.ts` and `supabase/seed.sql`.

---

## Troubleshooting
- **Banner still says "Demo preview":** Confirm `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in Vercel Environment Variables and redeploy (Vite injects `VITE_` variables at build time).
- **401 or 503 error on `/api/*`:** Confirm `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server variables without `VITE_`) are set in Vercel and redeploy.
- **Guest sign-in fails:** Check Supabase → **Authentication** → **Sign In / Providers** → **Allow anonymous sign-ins** is turned ON.
- **Refreshing `/shop` or `/product/...` gives 404 on Vercel:** Ensure `vercel.json` is at the repository root with the SPA rewrite excluding `/api/`.
