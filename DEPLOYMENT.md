# Deploying QuickTools on a VPS with Coolify

QuickTools is a static, 100% client-side web application—no database, backend API, or environment variables are required.

## Before You Deploy

1. Push this repository to GitHub (or another Git provider connected to Coolify).
2. Replace `https://your-domain.com` in `public/robots.txt` and `public/sitemap.xml` with your real public domain.
3. Update the contact details in `src/components/InfoView.tsx` with your preferred support email address or contact page URL.

## Coolify Settings (Recommended: Dockerfile)

1. In Coolify, create a **New Resource → Application** and select your repository and branch.
2. Set the **Build Pack** to **Dockerfile**.
3. Set **Dockerfile Location** to `/Dockerfile`.
4. Under **Network / Ports**:
   - **Ports Exposes**: `80`
   - **Domains**: `https://your-domain.com` (Coolify handles automatic HTTPS via Traefik/Let's Encrypt)
5. Under **Healthcheck** (optional; already built into the Dockerfile):
   - **Enabled**: Yes
   - **Path**: `/healthz`
   - **Port**: `80`
6. Leave **Environment Variables** empty—none are needed.
7. Click **Deploy**.

## Alternative: Coolify Static Site (Nixpacks)

If you prefer Coolify's built-in static deployment instead of Docker:

- **Build Pack**: `Nixpacks` (Static site enabled)
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Publish Directory**: `dist`

> Note: The Dockerfile option is recommended because it includes gzip compression, security headers, immutable caching for hashed assets, and the `/healthz` endpoint out of the box.

## After Going Live

- Open `https://your-domain.com/healthz` and confirm it returns `ok`.
- Open `https://your-domain.com/robots.txt`, `/sitemap.xml`, and `/llms.txt` to confirm they load properly.
- Submit `https://your-domain.com/sitemap.xml` in Google Search Console.
- Note on `public/assets/aistudio`: `.dockerignore` excludes local uploaded reference PDFs from the production image so they are not served publicly.
