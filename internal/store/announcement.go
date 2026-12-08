package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// Announcement describes a backend-pushed promotional or campus-service popup modal.
type Announcement struct {
	Enabled        bool    `json:"enabled"`
	ID             string  `json:"id"`
	BadgeZh        string  `json:"badge_zh,omitempty"`
	BadgeEn        string  `json:"badge_en,omitempty"`
	TitleZh        string  `json:"title_zh"`
	TitleEn        string  `json:"title_en,omitempty"`
	BodyZh         string  `json:"body_zh"`
	BodyEn         string  `json:"body_en,omitempty"`
	ImageURL       string  `json:"image_url,omitempty"`
	CTALabelZh     string  `json:"cta_label_zh,omitempty"`
	CTALabelEn     string  `json:"cta_label_en,omitempty"`
	CTAURL         string  `json:"cta_url,omitempty"`
	DismissLabelZh string  `json:"dismiss_label_zh,omitempty"`
	DismissLabelEn string  `json:"dismiss_label_en,omitempty"`
	ShowOnLogin    bool    `json:"show_on_login"`
	ShowOnce       bool    `json:"show_once"`
	UpdatedAt      float64 `json:"updated_at"`
}

func (s *PortalStore) announcementPath() string {
	return filepath.Join(s.DataDir, "announcement.json")
}

// ValidateSafePromoURL ensures CTA and banner URLs never contain javascript:/data: or open redirects via //host.
func ValidateSafePromoURL(raw string) error {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return nil
	}
	if strings.HasPrefix(trimmed, "/") {
		if strings.HasPrefix(trimmed, "//") {
			return errors.New("protocol-relative URLs are not allowed")
		}
		return nil
	}
	u, err := url.Parse(trimmed)
	if err != nil || u.Host == "" {
		return errors.New("URL must be an absolute https:// URL or relative /path")
	}
	scheme := strings.ToLower(u.Scheme)
	if scheme == "https" {
		return nil
	}
	if scheme == "http" {
		host := strings.ToLower(u.Hostname())
		if host == "127.0.0.1" || host == "localhost" || host == "10.0.2.2" {
			return nil
		}
	}
	return errors.New("only https:// (or local loopback http://) URLs are allowed")
}

// GetAnnouncementConfig loads the full stored announcement config (even if disabled), using mtime caching.
func (s *PortalStore) GetAnnouncementConfig() Announcement {
	p := s.announcementPath()
	info, err := os.Stat(p)
	if err != nil {
		return Announcement{ShowOnce: true}
	}

	s.annMu.RLock()
	if s.annCached != nil && info.ModTime().Equal(s.annModTime) {
		cp := *s.annCached
		s.annMu.RUnlock()
		return cp
	}
	s.annMu.RUnlock()

	raw, err := os.ReadFile(p)
	if err != nil {
		return Announcement{ShowOnce: true}
	}
	var ann Announcement
	if err := json.Unmarshal(raw, &ann); err != nil {
		return Announcement{ShowOnce: true}
	}

	s.annMu.Lock()
	s.annCached = &ann
	s.annModTime = info.ModTime()
	s.annMu.Unlock()
	return ann
}

// GetActiveAnnouncement returns a non-nil Announcement only when enabled and containing displayable content.
func (s *PortalStore) GetActiveAnnouncement() *Announcement {
	ann := s.GetAnnouncementConfig()
	if !ann.Enabled {
		return nil
	}
	if strings.TrimSpace(ann.TitleZh) == "" && strings.TrimSpace(ann.BodyZh) == "" {
		return nil
	}
	return &ann
}

// SaveAnnouncement validates, normalizes, and atomically writes announcement.json in DataDir.
func (s *PortalStore) SaveAnnouncement(ann Announcement, bumpID bool) (Announcement, error) {
	ann.ID = strings.TrimSpace(ann.ID)
	ann.BadgeZh = strings.TrimSpace(ann.BadgeZh)
	ann.BadgeEn = strings.TrimSpace(ann.BadgeEn)
	ann.TitleZh = strings.TrimSpace(ann.TitleZh)
	ann.TitleEn = strings.TrimSpace(ann.TitleEn)
	ann.BodyZh = strings.TrimSpace(ann.BodyZh)
	ann.BodyEn = strings.TrimSpace(ann.BodyEn)
	ann.ImageURL = strings.TrimSpace(ann.ImageURL)
	ann.CTALabelZh = strings.TrimSpace(ann.CTALabelZh)
	ann.CTALabelEn = strings.TrimSpace(ann.CTALabelEn)
	ann.CTAURL = strings.TrimSpace(ann.CTAURL)
	ann.DismissLabelZh = strings.TrimSpace(ann.DismissLabelZh)
	ann.DismissLabelEn = strings.TrimSpace(ann.DismissLabelEn)

	if err := ValidateSafePromoURL(ann.CTAURL); err != nil {
		return Announcement{}, fmt.Errorf("invalid cta_url: %w", err)
	}
	if err := ValidateSafePromoURL(ann.ImageURL); err != nil {
		return Announcement{}, fmt.Errorf("invalid image_url: %w", err)
	}
	if ann.Enabled && ann.TitleZh == "" && ann.BodyZh == "" {
		return Announcement{}, errors.New("title_zh or body_zh is required when announcement is enabled")
	}

	now := time.Now()
	if bumpID || ann.ID == "" {
		ann.ID = fmt.Sprintf("promo-%d", now.UnixMilli())
	}
	ann.UpdatedAt = float64(now.UnixNano()) / 1e9

	encoded, err := json.MarshalIndent(ann, "", "  ")
	if err != nil {
		return Announcement{}, err
	}
	encoded = append(encoded, '\n')

	target := s.announcementPath()
	tmp := target + ".tmp"
	if err := os.WriteFile(tmp, encoded, 0o600); err != nil {
		return Announcement{}, err
	}
	if err := os.Rename(tmp, target); err != nil {
		_ = os.Remove(tmp)
		return Announcement{}, err
	}

	info, statErr := os.Stat(target)
	s.annMu.Lock()
	cp := ann
	s.annCached = &cp
	if statErr == nil {
		s.annModTime = info.ModTime()
	}
	s.annMu.Unlock()
	return ann, nil
}

// DisableAnnouncement turns off the active popup while preserving the draft fields in announcement.json.
func (s *PortalStore) DisableAnnouncement() (Announcement, error) {
	cur := s.GetAnnouncementConfig()
	cur.Enabled = false
	return s.SaveAnnouncement(cur, false)
}
