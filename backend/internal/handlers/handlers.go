// Package handlers contains the HTTP handlers for the LUME API.
package handlers

import (
	"encoding/json"
	"io"
	"log"
	"net"
	"net/http"
	"strings"
	"time"

	"lume/internal/auth"
	"lume/internal/content"
	"lume/internal/media"
	"lume/internal/models"
	"lume/internal/storage"
)

type API struct {
	store   *storage.Store
	content *content.Store
	media   *media.Store
	auth    *auth.Authenticator
}

func New(store *storage.Store, c *content.Store, m *media.Store, a *auth.Authenticator) *API {
	return &API{store: store, content: c, media: m, auth: a}
}

// ---- public ---------------------------------------------------------------

func (a *API) Health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"status": "ok",
		"time":   time.Now().UTC().Format(time.RFC3339),
	})
}

// Content serves the admin-managed content document (empty object if unset).
func (a *API) Content(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache")
	_, _ = w.Write(a.content.Get())
}

// CreateConsultation validates and stores a private consultation booking.
func (a *API) CreateConsultation(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "Phương thức không được hỗ trợ.")
		return
	}
	var c models.Consultation
	dec := json.NewDecoder(io.LimitReader(r.Body, 16<<10))
	if err := dec.Decode(&c); err != nil {
		writeError(w, http.StatusBadRequest, "Dữ liệu gửi lên không hợp lệ.")
		return
	}
	if err := c.Validate(); err != nil {
		writeError(w, http.StatusUnprocessableEntity, err.Error())
		return
	}
	c.IP = clientIP(r)
	if err := a.store.Save(&c); err != nil {
		log.Printf("store consultation: %v", err)
		writeError(w, http.StatusInternalServerError, "Không thể lưu yêu cầu. Vui lòng thử lại.")
		return
	}
	log.Printf("new consultation %s · %s · %s", c.ID, c.AssetType, c.Email)
	writeJSON(w, http.StatusCreated, map[string]any{"id": c.ID, "message": "Yêu cầu đã được tiếp nhận."})
}

// ---- admin ----------------------------------------------------------------

func (a *API) Login(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "Phương thức không được hỗ trợ.")
		return
	}
	var body struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(io.LimitReader(r.Body, 4<<10)).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "Dữ liệu không hợp lệ.")
		return
	}
	token, err := a.auth.Login(body.Username, body.Password)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"token": token})
}

// RequireAuth wraps admin handlers with bearer-token verification.
func (a *API) RequireAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		header := r.Header.Get("Authorization")
		token := strings.TrimPrefix(header, "Bearer ")
		if token == header || a.auth.Verify(token) != nil {
			writeError(w, http.StatusUnauthorized, "Yêu cầu xác thực.")
			return
		}
		next(w, r)
	}
}

func (a *API) SaveContent(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		writeError(w, http.StatusMethodNotAllowed, "Phương thức không được hỗ trợ.")
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, 4<<20))
	if err != nil {
		writeError(w, http.StatusBadRequest, "Không đọc được dữ liệu.")
		return
	}
	if err := a.content.Save(body); err != nil {
		writeError(w, http.StatusUnprocessableEntity, err.Error())
		return
	}
	log.Printf("content updated (%d bytes)", len(body))
	writeJSON(w, http.StatusOK, map[string]string{"message": "Đã lưu nội dung."})
}

func (a *API) ListConsultations(w http.ResponseWriter, _ *http.Request) {
	items, err := a.store.List()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Không thể tải danh sách.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items})
}

func (a *API) Upload(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "Phương thức không được hỗ trợ.")
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 10<<20) // 10 MB
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		writeError(w, http.StatusRequestEntityTooLarge, "Tệp quá lớn (tối đa 10MB).")
		return
	}
	file, header, err := r.FormFile("file")
	if err != nil {
		writeError(w, http.StatusBadRequest, "Không tìm thấy tệp.")
		return
	}
	defer file.Close()
	item, err := a.media.Save(file, header)
	if err != nil {
		writeError(w, http.StatusUnprocessableEntity, err.Error())
		return
	}
	log.Printf("uploaded %s", item.URL)
	writeJSON(w, http.StatusCreated, item)
}

func (a *API) ListMedia(w http.ResponseWriter, _ *http.Request) {
	items, err := a.media.List()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Không thể tải danh sách hình ảnh.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items})
}

// ---- helpers --------------------------------------------------------------

func clientIP(r *http.Request) string {
	if fwd := r.Header.Get("X-Forwarded-For"); fwd != "" {
		return strings.TrimSpace(strings.Split(fwd, ",")[0])
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}
