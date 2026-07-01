// Command lume is the production HTTP server for the LUME platform.
// It serves the embedded React SPA, a JSON API (public + admin CMS),
// uploaded media, and dynamic SEO endpoints (sitemap.xml / robots.txt).
package main

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"lume/internal/auth"
	"lume/internal/content"
	"lume/internal/handlers"
	"lume/internal/media"
	"lume/internal/storage"
	"lume/web"
)

func main() {
	addr := envOr("LUME_ADDR", ":8080")
	dataDir := envOr("LUME_DATA_DIR", "data")
	siteURL := strings.TrimRight(envOr("LUME_SITE_URL", "https://lume.vn"), "/")
	adminUser := envOr("LUME_ADMIN_USER", "admin")
	adminPass := envOr("LUME_ADMIN_PASS", "lume-admin-2026")
	secret := envOr("LUME_SECRET", "lume-default-secret-change-me")
	if secret == "lume-default-secret-change-me" {
		log.Println("WARNING: LUME_SECRET is unset — using an insecure default. Set it in production.")
	}

	store, err := storage.New(filepath.Join(dataDir, "consultations.jsonl"))
	if err != nil {
		log.Fatalf("init storage: %v", err)
	}
	contentStore, err := content.New(filepath.Join(dataDir, "content.json"))
	if err != nil {
		log.Fatalf("init content: %v", err)
	}
	mediaStore, err := media.New(filepath.Join(dataDir, "uploads"))
	if err != nil {
		log.Fatalf("init media: %v", err)
	}
	authn := auth.New(adminUser, adminPass, secret, 12*time.Hour)
	api := handlers.New(store, contentStore, mediaStore, authn)

	dist, err := web.Dist()
	if err != nil {
		log.Fatalf("load embedded frontend: %v", err)
	}

	// Resolve the __SITE_URL__ placeholder baked into index.html so that
	// Open Graph / Twitter / canonical / JSON-LD URLs always reflect the
	// configured public site URL. Social crawlers (Facebook, LinkedIn,
	// Twitter, Zalo) don't run JS, so these static <head> tags — not the
	// React-Helmet ones — are what they actually read for link previews.
	indexHTML, err := fs.ReadFile(dist, "index.html")
	if err != nil {
		log.Fatalf("read embedded index.html: %v", err)
	}
	indexHTML = []byte(strings.ReplaceAll(string(indexHTML), "__SITE_URL__", siteURL))

	mux := http.NewServeMux()

	// Public API
	mux.HandleFunc("/api/health", api.Health)
	mux.HandleFunc("/api/content", api.Content)
	mux.HandleFunc("/api/consultations", api.CreateConsultation)

	// Admin API
	mux.HandleFunc("/api/admin/login", api.Login)
	mux.HandleFunc("/api/admin/content", api.RequireAuth(api.SaveContent))
	mux.HandleFunc("/api/admin/consultations", api.RequireAuth(api.ListConsultations))
	mux.HandleFunc("/api/admin/upload", api.RequireAuth(api.Upload))
	mux.HandleFunc("/api/admin/media", api.RequireAuth(api.ListMedia))

	// Uploaded media
	uploads := http.FileServer(http.Dir(mediaStore.Dir()))
	mux.Handle("/uploads/", cacheLong(http.StripPrefix("/uploads/", uploads)))

	// SEO endpoints (dynamic, reflect the configured site URL)
	mux.HandleFunc("/robots.txt", robotsHandler(siteURL))
	mux.HandleFunc("/sitemap.xml", sitemapHandler(siteURL))

	// SPA (fallback)
	mux.Handle("/", spaHandler(dist, indexHTML))

	srv := &http.Server{
		Addr:              addr,
		Handler:           securityHeaders(logging(mux)),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		log.Printf("LUME server listening on %s (site: %s)", addr, siteURL)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	log.Println("shutting down...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("shutdown: %v", err)
	}
}

func spaHandler(dist fs.FS, indexHTML []byte) http.Handler {
	fileServer := http.FileServer(http.FS(dist))
	serveIndex := func(w http.ResponseWriter) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		_, _ = w.Write(indexHTML)
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		clean := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if clean == "" || clean == "index.html" {
			// Serve the placeholder-resolved index so OG/canonical tags are correct.
			serveIndex(w)
			return
		}
		if f, err := dist.Open(clean); err == nil {
			f.Close()
			if strings.HasPrefix(clean, "assets/") {
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			}
			fileServer.ServeHTTP(w, r)
			return
		}
		// Unknown path → SPA fallback (also the placeholder-resolved index).
		serveIndex(w)
	})
}

func robotsHandler(siteURL string) http.HandlerFunc {
	body := fmt.Sprintf("User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: %s/sitemap.xml\n", siteURL)
	return func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		_, _ = w.Write([]byte(body))
	}
}

func sitemapHandler(siteURL string) http.HandlerFunc {
	lastmod := time.Now().UTC().Format("2006-01-02")
	body := fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>%s/</loc>
    <lastmod>%s</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`, siteURL, lastmod)
	return func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/xml; charset=utf-8")
		_, _ = w.Write([]byte(body))
	}
}

func cacheLong(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "public, max-age=2592000")
		next.ServeHTTP(w, r)
	})
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "SAMEORIGIN")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		h.Set("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
		next.ServeHTTP(w, r)
	})
}

func logging(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		sw := &statusWriter{ResponseWriter: w, status: http.StatusOK}
		next.ServeHTTP(sw, r)
		log.Printf("%s %s %d %s", r.Method, r.URL.Path, sw.status, time.Since(start).Round(time.Millisecond))
	})
}

type statusWriter struct {
	http.ResponseWriter
	status int
}

func (s *statusWriter) WriteHeader(code int) {
	s.status = code
	s.ResponseWriter.WriteHeader(code)
}

func envOr(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
