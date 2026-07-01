# LUME — Deployment runbook (lume.9bricks.com)

The LUME app is **one Go container** serving both the website and the API on `:8080`.
Getting it live = **(1) run the container** + **(2) connect Cloudflare to that container**.

DNS being "pointed" is not enough — Cloudflare must reach a running origin, or every
request falls to a 404 (which is exactly what `lume.9bricks.com` returns right now).

---

## Step 1 — Run the container on your server

```bash
cd lume
cp .env.example .env          # set LUME_ADMIN_PASS and LUME_SECRET
docker compose up -d --build

# Verify locally on the server — this MUST return JSON, not 404:
docker compose ps                       # lume should be "healthy"
curl -s localhost:8080/api/health       # -> {"status":"ok", ...}
curl -s localhost:8080/ | grep -o '<title>[^<]*</title>'
```

If `curl localhost:8080/api/health` does **not** return JSON, stop here — the
container isn't running; fix that first (`docker compose logs`).

## Step 2 — Connect Cloudflare to `localhost:8080`

### Option A — Cloudflare Tunnel (recommended, no open ports)

```bash
cloudflared tunnel login
cloudflared tunnel create lume
cloudflared tunnel route dns lume lume.9bricks.com
cloudflared tunnel route dns lume api-lume.9bricks.com
# Put deploy/cloudflared-config.yml at ~/.cloudflared/config.yml, fill the UUID, then:
cloudflared tunnel run lume      # or: install as a service → cloudflared service install
```

The tunnel's `ingress` MUST list both hostnames → `http://localhost:8080`
(see `deploy/cloudflared-config.yml`). If a hostname is missing from `ingress`,
it falls through to the catch-all `http_status:404` — the bug you're seeing.

### Option B — VPS with a public IP + reverse proxy

1. DNS: an **A record** `lume` → your VPS IP (Cloudflare proxy on/orange cloud is fine).
2. On the VPS, run nginx with `deploy/nginx.conf` (proxies `:80 → :8080`), add a
   `server_name api-lume.9bricks.com` block too, or just point both A records at the VPS.
3. Cloudflare SSL mode: **Full** (or Full strict if origin has a cert).

---

## Common causes of the current 404

- **Container not running** → `curl localhost:8080/api/health` fails on the server.
- **Tunnel ingress missing the hostname** → falls to `http_status:404`.
- **A separate Cloudflare Pages/Worker project owns the hostname** → it intercepts
  before the tunnel. Remove that custom-domain binding.
- **DNS record is "DNS only" pointing nowhere**, or A record → wrong IP.

---

## Note on architecture vs. `api-lume.9bricks.com`

You don't strictly need a separate API host: the frontend calls the API with **relative
`/api`** paths, so it works entirely on `lume.9bricks.com`. `api-lume.9bricks.com` is
optional and just points at the same container. (If you ever want the API on a truly
separate origin, that needs CORS + a build-time API base URL — not required for now.)
