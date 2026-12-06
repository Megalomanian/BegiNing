package crypto

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestPythonFernetCompat(t *testing.T) {
	// Vector generated directly by Python cryptography.fernet.Fernet
	const pyKey = "fzhfsB_4KElbo2Du0nKDdBkzKuGWjJ5HENS3ghDNVRU="
	const pyToken = "gAAAAABrFPEADNC-fbsFWrqhe5snIV2qGZ4tPzX_Dp-PamuaCUMK8dOXVCMcDUFbfJD0lkX1qbO_fVkYljQ8HyKVTCc0DwLOe_61_VjpzyyEFZWh3UYmVI4EYvaBOrNg0LTMpr4a1wXmijitIwcbkRz13Cs1kJeQGGs6mJ0TplmrFzEYc6rH1gruWBV3XiNrJ4wIL8Cr5SnQ"
	const expectedPlain = `[{"name": "JSESSIONID", "value": "ABC123XYZ.node1", "domain": "jwgl.nxu.edu.cn", "path": "/"}]`

	f, err := ParseKey([]byte(pyKey))
	if err != nil {
		t.Fatalf("ParseKey failed: %v", err)
	}
	got, err := f.Decrypt([]byte(pyToken))
	if err != nil {
		t.Fatalf("Decrypt failed: %v", err)
	}
	if string(got) != expectedPlain {
		t.Fatalf("plaintext mismatch:\ngot:  %s\nwant: %s", string(got), expectedPlain)
	}

	// Round-trip encrypt & decrypt
	enc, err := f.Encrypt([]byte(expectedPlain))
	if err != nil {
		t.Fatalf("Encrypt failed: %v", err)
	}
	dec, err := f.Decrypt(enc)
	if err != nil {
		t.Fatalf("Decrypt round-trip failed: %v", err)
	}
	if !bytes.Equal(dec, []byte(expectedPlain)) {
		t.Fatalf("round-trip mismatch: %s", string(dec))
	}

	// Tampered token must fail
	bad := append([]byte(nil), enc...)
	bad[len(bad)-2] ^= 0x01
	if _, err := f.Decrypt(bad); err == nil {
		t.Fatalf("expected error on tampered token")
	}
}

func TestLoadOrCreateKey(t *testing.T) {
	dir := t.TempDir()
	keyPath := filepath.Join(dir, "sub", "secret.key")
	f1, err := LoadOrCreateKey(keyPath)
	if err != nil {
		t.Fatalf("LoadOrCreateKey create failed: %v", err)
	}
	if _, err := os.Stat(keyPath); err != nil {
		t.Fatalf("key file missing: %v", err)
	}
	ct, err := f1.Encrypt([]byte("hello"))
	if err != nil {
		t.Fatalf("Encrypt failed: %v", err)
	}
	f2, err := LoadOrCreateKey(keyPath)
	if err != nil {
		t.Fatalf("LoadOrCreateKey reload failed: %v", err)
	}
	pt, err := f2.Decrypt(ct)
	if err != nil || string(pt) != "hello" {
		t.Fatalf("reload decrypt failed: %q, %v", string(pt), err)
	}
}

func TestPythonScryptAndSHA256Compat(t *testing.T) {
	const pyHash = "scrypt$16384$8$1$d43f8f0bb249c03b373f122417b5fd6f$285c5c4bea62a01fab054f60edc4087bea754525e6a2ee0293856249d421d2c0"
	if !VerifyPasswordScrypt("MySecretPass!2026", pyHash) {
		t.Fatalf("failed to verify Python scrypt hash")
	}
	if VerifyPasswordScrypt("WrongPass", pyHash) {
		t.Fatalf("unexpectedly accepted wrong password")
	}

	h, err := HashPasswordScrypt("AnotherPass#123")
	if err != nil {
		t.Fatalf("HashPasswordScrypt failed: %v", err)
	}
	if !VerifyPasswordScrypt("AnotherPass#123", h) {
		t.Fatalf("self-generated scrypt verify failed")
	}

	const wantTokenHash = "84a8370cbfe07b80e5045a14052fc7a441080d3ea210bb23e8a5dca5f94047f8"
	if got := HashTokenSHA256("sample_raw_portal_token_12345"); got != wantTokenHash {
		t.Fatalf("SHA256 mismatch: got %s, want %s", got, wantTokenHash)
	}
}
