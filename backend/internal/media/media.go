// Package media stores uploaded images on disk and lists them for the admin UI.
package media

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

// allowed maps accepted MIME types to file extensions.
var allowed = map[string]string{
	"image/jpeg":    ".jpg",
	"image/png":     ".png",
	"image/webp":    ".webp",
	"image/gif":     ".gif",
	"image/svg+xml": ".svg",
	"image/avif":    ".avif",
}

type Item struct {
	URL  string `json:"url"`
	Name string `json:"name"`
}

type Store struct {
	dir string
}

func New(dir string) (*Store, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	return &Store{dir: dir}, nil
}

// Dir is the on-disk directory, served at /uploads/.
func (s *Store) Dir() string { return s.dir }

// Save validates and writes an uploaded file, returning its public item.
func (s *Store) Save(file multipart.File, header *multipart.FileHeader) (Item, error) {
	ct := header.Header.Get("Content-Type")
	ext, ok := allowed[ct]
	if !ok {
		// Fall back to the file extension for clients that omit a type.
		ext = strings.ToLower(filepath.Ext(header.Filename))
		valid := false
		for _, e := range allowed {
			if e == ext {
				valid = true
				break
			}
		}
		if !valid {
			return Item{}, errors.New("định dạng ảnh không được hỗ trợ (jpg, png, webp, gif, svg, avif)")
		}
	}

	name := randName() + ext
	dst := filepath.Join(s.dir, name)
	out, err := os.Create(dst)
	if err != nil {
		return Item{}, err
	}
	defer out.Close()
	if _, err := io.Copy(out, file); err != nil {
		return Item{}, err
	}
	return Item{URL: "/uploads/" + name, Name: header.Filename}, nil
}

// List returns stored images, newest first (by modification time).
func (s *Store) List() ([]Item, error) {
	entries, err := os.ReadDir(s.dir)
	if err != nil {
		return nil, err
	}
	type withTime struct {
		item Item
		mod  int64
	}
	var rows []withTime
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		info, err := e.Info()
		if err != nil {
			continue
		}
		rows = append(rows, withTime{
			item: Item{URL: "/uploads/" + e.Name(), Name: e.Name()},
			mod:  info.ModTime().UnixNano(),
		})
	}
	sort.Slice(rows, func(i, j int) bool { return rows[i].mod > rows[j].mod })
	items := make([]Item, 0, len(rows))
	for _, r := range rows {
		items = append(items, r.item)
	}
	return items, nil
}

func randName() string {
	b := make([]byte, 8)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}
