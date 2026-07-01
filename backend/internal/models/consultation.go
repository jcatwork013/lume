package models

import (
	"errors"
	"regexp"
	"strings"
	"time"
)

// Consultation is a private consultation booking submitted from the landing page.
type Consultation struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	Email     string    `json:"email"`
	AssetType string    `json:"assetType"`
	Message   string    `json:"message"`
	CreatedAt time.Time `json:"createdAt"`
	IP        string    `json:"ip,omitempty"`
}

var (
	emailRe = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]+$`)
	phoneRe = regexp.MustCompile(`^[\d\s+().-]{8,}$`)
)

// Validate checks required fields and basic formats, mirroring the client-side rules.
// It also trims fields in place so stored data is clean.
func (c *Consultation) Validate() error {
	c.Name = strings.TrimSpace(c.Name)
	c.Phone = strings.TrimSpace(c.Phone)
	c.Email = strings.TrimSpace(c.Email)
	c.AssetType = strings.TrimSpace(c.AssetType)
	c.Message = strings.TrimSpace(c.Message)

	switch {
	case c.Name == "":
		return errors.New("Vui lòng nhập họ và tên.")
	case len(c.Name) > 120:
		return errors.New("Họ và tên quá dài.")
	case !phoneRe.MatchString(c.Phone):
		return errors.New("Số điện thoại chưa hợp lệ.")
	case !emailRe.MatchString(c.Email):
		return errors.New("Email chưa hợp lệ.")
	case c.AssetType == "":
		return errors.New("Vui lòng chọn loại tài sản.")
	case len(c.Message) > 2000:
		return errors.New("Nội dung yêu cầu quá dài.")
	}
	return nil
}
