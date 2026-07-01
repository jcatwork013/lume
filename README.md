# LUME — Asset Stewardship Platform

> **Where Assets Become Legacy** · **Nơi tài sản trở thành di sản**

A world-class, **bilingual (VI/EN)**, SEO-optimized, mobile-first website for **LUME**, a premium
asset stewardship platform — with a built-in **admin CMS** (manage all content + upload images).
A **Go** backend serves the embedded **React (Vite + TypeScript)** SPA, a JSON API, uploaded media,
and dynamic SEO endpoints. Design language: *quiet luxury* — editorial typography, generous
whitespace, black/gold/off-white, buttery smooth-scroll animations.

Canonical domain: **https://lume.vn** (+ `www.lume.vn`; admin at `/admin`). `lume.9bricks.com` is kept as a parallel mirror.

---

## Highlights

- **Bilingual VI/EN** — every string is localized; instant in-page language switch (VI | EN),
  persisted per visitor, with per-language `<title>`, meta, Open Graph & locale tags.
- **Admin CMS** at `/admin` — log in, edit **all** content in both languages through a recursive
  form (sections expand, list items add/remove), **upload images**, and review consultation
  submissions. No rebuild needed — changes save to the server and the site reads them live.
- **Luxury motion** — Lenis smooth scrolling, scroll-progress bar, active-section nav, staggered
  reveals, animated count-up metrics, hero parallax, magnetic buttons, film grain. All respect
  `prefers-reduced-motion`.
- **Full SEO** — dynamic `/sitemap.xml` & `/robots.txt` (correct domain), JSON-LD
  (`Organization` + `ProfessionalService`), editable OG share image, semantic HTML, a11y.
- **Self-contained** — the Go binary embeds the built frontend (`go:embed`). One ~27 MB container.

---

## Stack

| Layer     | Technology                                                              |
| --------- | ----------------------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Vite, `react-helmet-async`, `lenis`, hand-written CSS |
| Backend   | Go 1.23 (standard library only) — embed, HMAC auth, JSONL + JSON storage |
| Packaging | Multi-stage Docker → single Alpine image; `docker-compose` + volume     |

---

## Project structure

```
lume/
├── Dockerfile · docker-compose.yml · .env.example
├── deploy/
│   ├── nginx/lume.vn.conf       # host reverse-proxy mapping for lume.vn (+ www) — LIVE
│   ├── nginx/lume.9bricks.com.conf  # mirror host
│   ├── nginx.conf               # generic :80 → :8080 reverse-proxy template
│   └── cloudflared-config.yml   # Cloudflare Tunnel mapping (alt.)
├── frontend/
│   ├── index.html               # static SEO meta + JSON-LD (crawl without JS)
│   └── src/
│       ├── content/             # default.json (canonical bilingual content) + types
│       ├── store.tsx            # language + content context (fetches /api/content)
│       ├── components/          # public sections + animation/UX primitives
│       ├── admin/               # CMS: AdminApp, recursive Editor, Media, Submissions
│       ├── hooks/ · lib/        # reveal, in-view, scroll, smooth-scroll engine
│       └── styles/index.css     # the full quiet-luxury design system
└── backend/
    ├── main.go                  # routing, SPA, /uploads, dynamic sitemap/robots, shutdown
    ├── web/web.go               # embeds frontend/dist
    └── internal/
        ├── content/             # admin-managed content store (JSON)
        ├── media/               # image upload + listing
        ├── auth/                # HMAC token login/verify
        ├── models/ · storage/   # consultation model + append-only JSONL store
        └── handlers/            # all HTTP handlers
```

---

## Run with Docker

```bash
cp .env.example .env       # then edit admin password + secret
docker compose up --build  # → http://localhost:8080   (admin: /admin)
```

State (content, submissions, uploads) persists in the `lume_data` volume at `/app/data`.

---

## Local development

```bash
# backend (http://localhost:8080)
cd backend && go run .

# frontend with HMR (http://localhost:5173, proxies /api → backend)
cd frontend && npm install && npm run dev
```

Production build without Docker: `cd frontend && npm ci && npm run build` then
`cd ../backend && go build -o lume . && ./lume`.

---

## Configuration (env vars)

| Var               | Default                      | Description                              |
| ----------------- | ---------------------------- | ---------------------------------------- |
| `LUME_ADDR`       | `:8080`                      | Listen address                           |
| `LUME_DATA_DIR`   | `data`                       | Holds content.json, consultations, uploads |
| `LUME_SITE_URL`   | `https://lume.vn`            | Canonical URL for sitemap/robots/OG      |
| `LUME_ADMIN_USER` | `admin`                      | Admin username                           |
| `LUME_ADMIN_PASS` | `lume-admin-2026`            | **Change in production**                 |
| `LUME_SECRET`     | (insecure default)           | Token signing key — `openssl rand -hex 32` |

---

## API

| Method | Path                        | Auth  | Description                       |
| ------ | --------------------------- | ----- | -------------------------------- |
| GET    | `/api/health`               | —     | Liveness                         |
| GET    | `/api/content`              | —     | Admin-managed content overrides  |
| POST   | `/api/consultations`        | —     | Submit a private consultation    |
| POST   | `/api/admin/login`          | —     | → bearer token                   |
| PUT    | `/api/admin/content`        | admin | Save site content                |
| GET    | `/api/admin/consultations`  | admin | List submissions                 |
| POST   | `/api/admin/upload`         | admin | Upload an image (multipart)      |
| GET    | `/api/admin/media`          | admin | List uploaded images             |
| GET    | `/sitemap.xml` · `/robots.txt` | —  | Dynamic, reflect `LUME_SITE_URL` |
| GET    | `/uploads/*`                | —     | Serve uploaded media             |

---

## Domain mapping — lume.vn (canonical) + lume.9bricks.com (mirror)

The public site **and** admin share one hostname (admin is path-based at `/admin`), so only **one**
DNS record + SSL cert per domain is needed. `lume.vn` is its own Cloudflare zone with a dedicated
Let's Encrypt cert, so `www.lume.vn` is fine; `lume.9bricks.com` stays as a parallel mirror.

> **9bricks rule of thumb:** under `*.9bricks.com`, Cloudflare Universal SSL does **not** cover
> 2-level subdomains like `admin.lume.9bricks.com`. If you split a 9bricks service out, use a
> **dash** at one level under the zone: `lume-admin.9bricks.com`. (Does not apply to the `lume.vn`
> zone, which has its own cert.)

**Live setup — host nginx (`deploy/nginx/lume.vn.conf`):** the container binds `127.0.0.1:18110`;
host nginx reverse-proxies `lume.vn` + `www.lume.vn` (and the `lume.9bricks.com` mirror) to it, with
Cloudflare (orange cloud) in front. Copy the conf into `/etc/nginx/sites-available/`, symlink it into
`sites-enabled/`, then `nginx -t && systemctl reload nginx`.

The container/binary just listens on `:8080`; `LUME_SITE_URL=https://lume.vn` makes sitemap/robots/OG
emit the right URLs.

---

## Editing content (admin)

1. Go to `https://lume.vn/admin` (locally `http://localhost:8080/admin`).
2. Log in with `LUME_ADMIN_USER` / `LUME_ADMIN_PASS`.
3. **Nội dung** tab — edit any field in VI and EN; **Hình ảnh** tab — upload images and copy their
   URL into image fields (hero background, philosophy image, OG share image, …);
   **Yêu cầu tư vấn** tab — view consultation submissions. Click **Lưu thay đổi** to publish.

---

© 2026 LUME Asset Stewardship Platform
