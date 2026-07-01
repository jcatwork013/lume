// Package auth provides a minimal, dependency-free admin authentication scheme:
// username/password login that issues an HMAC-signed, time-limited bearer token.
package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"time"
)

type Authenticator struct {
	username string
	password string
	secret   []byte
	ttl      time.Duration
}

func New(username, password, secret string, ttl time.Duration) *Authenticator {
	return &Authenticator{username: username, password: password, secret: []byte(secret), ttl: ttl}
}

type claims struct {
	Sub string `json:"sub"`
	Exp int64  `json:"exp"`
}

// Login verifies credentials (constant-time) and returns a signed token.
func (a *Authenticator) Login(username, password string) (string, error) {
	uOK := subtle.ConstantTimeCompare([]byte(username), []byte(a.username)) == 1
	pOK := subtle.ConstantTimeCompare([]byte(password), []byte(a.password)) == 1
	if !uOK || !pOK {
		return "", errors.New("Tài khoản hoặc mật khẩu không đúng.")
	}
	c := claims{Sub: username, Exp: time.Now().Add(a.ttl).Unix()}
	payload, _ := json.Marshal(c)
	body := base64.RawURLEncoding.EncodeToString(payload)
	return body + "." + a.sign(body), nil
}

// Verify checks the token signature and expiry.
func (a *Authenticator) Verify(token string) error {
	var body, sig string
	for i := 0; i < len(token); i++ {
		if token[i] == '.' {
			body, sig = token[:i], token[i+1:]
			break
		}
	}
	if body == "" || sig == "" {
		return errors.New("invalid token")
	}
	if subtle.ConstantTimeCompare([]byte(sig), []byte(a.sign(body))) != 1 {
		return errors.New("bad signature")
	}
	raw, err := base64.RawURLEncoding.DecodeString(body)
	if err != nil {
		return err
	}
	var c claims
	if err := json.Unmarshal(raw, &c); err != nil {
		return err
	}
	if time.Now().Unix() > c.Exp {
		return errors.New("token expired")
	}
	return nil
}

func (a *Authenticator) sign(body string) string {
	mac := hmac.New(sha256.New, a.secret)
	fmt.Fprint(mac, body)
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}
