package store

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

const (
	DefaultAndroidDownloadPath = "/download/BegiNing-android.apk"
	DefaultAndroidFallbackURL  = "https://github.com/Megalomanian/BegiNing-Android/releases/latest"
)

var reSHA256Hex = regexp.MustCompile(`^[0-9a-f]{64}$`)

// AppUpdateConfig describes backend-managed Android client release metadata consumed by
// GET /api/app/version and optionally inlined into GET /api/dashboard as `app_update`.
type AppUpdateConfig struct {
	Enabled           bool    `json:"enabled"`
	Platform          string  `json:"platform,omitempty"`
	LatestVersion     string  `json:"latest_version"`
	LatestBuild       int     `json:"latest_build"`
	MinSupportedBuild int     `json:"min_supported_build,omitempty"`
	Force             bool    `json:"force"`
	DownloadURL       string  `json:"download_url"`
	FallbackURL       string  `json:"fallback_url,omitempty"`
	ChangelogZh       string  `json:"changelog_zh,omitempty"`
	ChangelogEn       string  `json:"changelog_en,omitempty"`
	PublishedAt       string  `json:"published_at,omitempty"`
	SHA256            string  `json:"sha256,omitempty"`
	UpdatedAt         float64 `json:"updated_at"`
}

func (s *PortalStore) appUpdatePath() string {
	return filepath.Join(s.DataDir, "app_update.json")
}

// UploadedAPKPath returns the canonical path for the hosted Android release APK.
func (s *PortalStore) UploadedAPKPath() string {
	return filepath.Join(s.DataDir, "downloads", "BegiNing-android.apk")
}

// ComputeUploadedAPKSHA256 streams the hosted APK file and returns its lowercase SHA-256 hex digest.
func (s *PortalStore) ComputeUploadedAPKSHA256() (string, error) {
	f, err := os.Open(s.UploadedAPKPath())
	if err != nil {
		return "", err
	}
	defer f.Close()

	info, err := f.Stat()
	if err != nil || info.IsDir() {
		return "", os.ErrNotExist
	}

	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

// GetAppUpdateConfig loads app_update.json (even when disabled) with mtime-based caching.
func (s *PortalStore) GetAppUpdateConfig() AppUpdateConfig {
	p := s.appUpdatePath()
	info, err := os.Stat(p)
	if err != nil {
		return AppUpdateConfig{
			Platform:    "android",
			DownloadURL: DefaultAndroidDownloadPath,
			FallbackURL: DefaultAndroidFallbackURL,
		}
	}

	s.updMu.RLock()
	if s.updCached != nil && info.ModTime().Equal(s.updModTime) {
		cp := *s.updCached
		s.updMu.RUnlock()
		return cp
	}
	s.updMu.RUnlock()

	raw, err := os.ReadFile(p)
	if err != nil {
		return AppUpdateConfig{Platform: "android"}
	}
	var cfg AppUpdateConfig
	if err := json.Unmarshal(raw, &cfg); err != nil {
		return AppUpdateConfig{Platform: "android"}
	}
	if strings.TrimSpace(cfg.Platform) == "" {
		cfg.Platform = "android"
	}

	s.updMu.Lock()
	s.updCached = &cfg
	s.updModTime = info.ModTime()
	s.updMu.Unlock()
	return cfg
}

// GetActiveAppUpdate returns a non-nil AppUpdateConfig only when enabled and containing valid version metadata.
func (s *PortalStore) GetActiveAppUpdate() *AppUpdateConfig {
	cfg := s.GetAppUpdateConfig()
	if !cfg.Enabled {
		return nil
	}
	if cfg.LatestBuild <= 0 && strings.TrimSpace(cfg.LatestVersion) == "" {
		return nil
	}
	return &cfg
}

// SaveAppUpdate validates, normalizes, and atomically writes app_update.json in DataDir.
// When autoSHA256 is true, it hashes data/downloads/BegiNing-android.apk and fills SHA256.
func (s *PortalStore) SaveAppUpdate(cfg AppUpdateConfig, autoSHA256 bool) (AppUpdateConfig, error) {
	cfg.Platform = strings.ToLower(strings.TrimSpace(cfg.Platform))
	if cfg.Platform == "" {
		cfg.Platform = "android"
	}
	if cfg.Platform != "android" {
		return AppUpdateConfig{}, errors.New("only platform=android is supported")
	}
	cfg.LatestVersion = strings.TrimSpace(cfg.LatestVersion)
	cfg.DownloadURL = strings.TrimSpace(cfg.DownloadURL)
	cfg.FallbackURL = strings.TrimSpace(cfg.FallbackURL)
	cfg.ChangelogZh = strings.TrimSpace(cfg.ChangelogZh)
	cfg.ChangelogEn = strings.TrimSpace(cfg.ChangelogEn)
	cfg.PublishedAt = strings.TrimSpace(cfg.PublishedAt)
	cfg.SHA256 = strings.ToLower(strings.TrimSpace(cfg.SHA256))

	if cfg.LatestBuild < 0 {
		return AppUpdateConfig{}, errors.New("latest_build must be >= 0")
	}
	if cfg.MinSupportedBuild < 0 {
		return AppUpdateConfig{}, errors.New("min_supported_build must be >= 0")
	}

	if cfg.Enabled {
		if cfg.LatestBuild == 0 && cfg.LatestVersion == "" {
			return AppUpdateConfig{}, errors.New("latest_version or latest_build is required when enabled")
		}
		if cfg.DownloadURL == "" {
			cfg.DownloadURL = DefaultAndroidDownloadPath
		}
		if cfg.FallbackURL == "" {
			cfg.FallbackURL = DefaultAndroidFallbackURL
		}
	}

	if err := ValidateSafePromoURL(cfg.DownloadURL); err != nil {
		return AppUpdateConfig{}, fmt.Errorf("invalid download_url: %w", err)
	}
	if err := ValidateSafePromoURL(cfg.FallbackURL); err != nil {
		return AppUpdateConfig{}, fmt.Errorf("invalid fallback_url: %w", err)
	}

	if autoSHA256 {
		digest, err := s.ComputeUploadedAPKSHA256()
		if err != nil {
			return AppUpdateConfig{}, fmt.Errorf("compute APK sha256: %w", err)
		}
		cfg.SHA256 = digest
	}
	if cfg.SHA256 != "" && !reSHA256Hex.MatchString(cfg.SHA256) {
		return AppUpdateConfig{}, errors.New("sha256 must be a 64-character hex string")
	}

	now := time.Now()
	if cfg.Enabled && cfg.PublishedAt == "" {
		cfg.PublishedAt = now.UTC().Format(time.RFC3339)
	}
	cfg.UpdatedAt = float64(now.UnixNano()) / 1e9

	encoded, err := json.MarshalIndent(cfg, "", "  ")
	if err != nil {
		return AppUpdateConfig{}, err
	}
	encoded = append(encoded, '\n')

	target := s.appUpdatePath()
	tmp := target + ".tmp"
	if err := os.WriteFile(tmp, encoded, 0o600); err != nil {
		return AppUpdateConfig{}, err
	}
	if err := os.Rename(tmp, target); err != nil {
		_ = os.Remove(tmp)
		return AppUpdateConfig{}, err
	}

	info, statErr := os.Stat(target)
	s.updMu.Lock()
	cp := cfg
	s.updCached = &cp
	if statErr == nil {
		s.updModTime = info.ModTime()
	}
	s.updMu.Unlock()
	return cfg, nil
}

// DisableAppUpdate turns off active update distribution while preserving draft fields in app_update.json.
func (s *PortalStore) DisableAppUpdate() (AppUpdateConfig, error) {
	cur := s.GetAppUpdateConfig()
	cur.Enabled = false
	return s.SaveAppUpdate(cur, false)
}
