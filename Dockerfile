# syntax=docker/dockerfile:1

# ── Stage 1: build the React frontend ──────────────────────────────────────
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci
COPY frontend/ ./
# Vite emits the production bundle to ../backend/web/dist (see vite.config.ts).
RUN npm run build

# ── Stage 2: build the Go backend (with the frontend embedded) ─────────────
FROM golang:1.23-alpine AS backend
WORKDIR /app/backend
COPY backend/go.mod ./
RUN go mod download
COPY backend/ ./
# Bring in the freshly built frontend so go:embed can pick it up.
COPY --from=frontend /app/backend/web/dist ./web/dist
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -trimpath -o /lume .

# ── Stage 3: minimal runtime image ─────────────────────────────────────────
FROM alpine:3.20
RUN apk add --no-cache ca-certificates wget \
    && adduser -D -u 10001 lume \
    && mkdir -p /app/data \
    && chown -R lume:lume /app
WORKDIR /app
COPY --from=backend /lume /app/lume

USER lume
EXPOSE 8080
ENV LUME_ADDR=":8080" \
    LUME_DATA_DIR="/app/data" \
    LUME_SITE_URL="https://lume.vn" \
    LUME_ADMIN_USER="admin" \
    LUME_ADMIN_PASS="lume-admin-2026" \
    LUME_SECRET="change-me-in-production"
# /app/data holds content.json, consultations.jsonl and uploads/ (persist it).
VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://localhost:8080/api/health || exit 1

ENTRYPOINT ["/app/lume"]
