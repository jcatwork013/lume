// Package content stores the admin-managed site content document.
// Content is held as raw JSON so the backend stays agnostic to the (large,
// evolving) bilingual schema owned by the frontend.
package content

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"sync"
)

type Store struct {
	mu   sync.RWMutex
	path string
	data json.RawMessage
}

// New loads existing content from disk if present.
func New(path string) (*Store, error) {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return nil, err
	}
	s := &Store{path: path}
	if b, err := os.ReadFile(path); err == nil && len(b) > 0 {
		s.data = b
	}
	return s, nil
}

// Get returns the stored content document, or an empty object if none saved yet.
// The frontend merges this over its bundled defaults.
func (s *Store) Get() json.RawMessage {
	s.mu.RLock()
	defer s.mu.RUnlock()
	if len(s.data) == 0 {
		return json.RawMessage("{}")
	}
	return s.data
}

// Save validates that the body is a JSON object and persists it atomically.
func (s *Store) Save(body []byte) error {
	var probe map[string]json.RawMessage
	if err := json.Unmarshal(body, &probe); err != nil {
		return errors.New("nội dung không phải JSON hợp lệ")
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, body, 0o600); err != nil {
		return err
	}
	if err := os.Rename(tmp, s.path); err != nil {
		return err
	}
	s.data = append(json.RawMessage(nil), body...)
	return nil
}
