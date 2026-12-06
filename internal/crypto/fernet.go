package crypto

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

const (
	fernetVersion byte = 0x80
	minTokenBytes      = 1 + 8 + aes.BlockSize + aes.BlockSize + sha256.Size // 57 bytes minimum
)

var (
	ErrInvalidKey   = errors.New("fernet: invalid key")
	ErrInvalidToken = errors.New("fernet: invalid token")
)

// Fernet implements Python cryptography.fernet.Fernet binary-compatible encryption/decryption.
type Fernet struct {
	signingKey [16]byte
	encKey     [16]byte
}

// ParseKey parses a 44-byte URL-safe base64 Fernet key (matching Python Fernet).
func ParseKey(encoded []byte) (*Fernet, error) {
	trimmed := strings.TrimSpace(string(encoded))
	if trimmed == "" {
		return nil, ErrInvalidKey
	}
	raw, err := base64.URLEncoding.DecodeString(trimmed)
	if err != nil {
		raw, err = base64.RawURLEncoding.DecodeString(trimmed)
		if err != nil {
			return nil, fmt.Errorf("%w: %v", ErrInvalidKey, err)
		}
	}
	if len(raw) != 32 {
		return nil, fmt.Errorf("%w: expected 32 decoded bytes, got %d", ErrInvalidKey, len(raw))
	}
	f := &Fernet{}
	copy(f.signingKey[:], raw[:16])
	copy(f.encKey[:], raw[16:32])
	return f, nil
}

// LoadOrCreateKey loads secret.key or generates a new 0600 key if absent.
func LoadOrCreateKey(keyPath string) (*Fernet, error) {
	dir := filepath.Dir(keyPath)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, err
	}
	_ = os.Chmod(dir, 0o700)

	data, err := os.ReadFile(keyPath)
	if err != nil {
		if !os.IsNotExist(err) {
			return nil, err
		}
		var raw [32]byte
		if _, rerr := rand.Read(raw[:]); rerr != nil {
			return nil, rerr
		}
		encoded := []byte(base64.URLEncoding.EncodeToString(raw[:]))
		if werr := os.WriteFile(keyPath, encoded, 0o600); werr != nil {
			return nil, werr
		}
		_ = os.Chmod(keyPath, 0o600)
		return ParseKey(encoded)
	}
	return ParseKey(data)
}

// Encrypt encrypts plaintext into URL-safe base64 ASCII token bytes identical to Python Fernet.encrypt.
func (f *Fernet) Encrypt(plaintext []byte) ([]byte, error) {
	return f.encryptAt(plaintext, time.Now().Unix())
}

func (f *Fernet) encryptAt(plaintext []byte, unixSec int64) ([]byte, error) {
	var iv [aes.BlockSize]byte
	if _, err := rand.Read(iv[:]); err != nil {
		return nil, err
	}

	padded := pkcs7Pad(plaintext, aes.BlockSize)
	block, err := aes.NewCipher(f.encKey[:])
	if err != nil {
		return nil, err
	}

	ct := make([]byte, len(padded))
	cipher.NewCBCEncrypter(block, iv[:]).CryptBlocks(ct, padded)

	payloadLen := 1 + 8 + aes.BlockSize + len(ct) + sha256.Size
	payload := make([]byte, payloadLen)
	payload[0] = fernetVersion
	binary.BigEndian.PutUint64(payload[1:9], uint64(unixSec))
	copy(payload[9:25], iv[:])
	copy(payload[25:25+len(ct)], ct)

	mac := hmac.New(sha256.New, f.signingKey[:])
	mac.Write(payload[:25+len(ct)])
	copy(payload[25+len(ct):], mac.Sum(nil))

	out := make([]byte, base64.URLEncoding.EncodedLen(len(payload)))
	base64.URLEncoding.Encode(out, payload)
	return out, nil
}

// Decrypt decrypts a Fernet token (URL-safe base64 ASCII bytes, or raw 0x80 payload).
func (f *Fernet) Decrypt(token []byte) ([]byte, error) {
	if len(token) == 0 {
		return nil, ErrInvalidToken
	}

	var payload []byte
	trimmed := strings.TrimSpace(string(token))
	if decoded, err := base64.URLEncoding.DecodeString(trimmed); err == nil {
		payload = decoded
	} else if decoded, err := base64.RawURLEncoding.DecodeString(trimmed); err == nil {
		payload = decoded
	} else if len(token) >= minTokenBytes && token[0] == fernetVersion {
		payload = token
	} else {
		return nil, ErrInvalidToken
	}

	if len(payload) < minTokenBytes || payload[0] != fernetVersion {
		return nil, ErrInvalidToken
	}

	ctLen := len(payload) - (1 + 8 + aes.BlockSize + sha256.Size)
	if ctLen <= 0 || ctLen%aes.BlockSize != 0 {
		return nil, ErrInvalidToken
	}

	macOffset := len(payload) - sha256.Size
	mac := hmac.New(sha256.New, f.signingKey[:])
	mac.Write(payload[:macOffset])
	if !hmac.Equal(mac.Sum(nil), payload[macOffset:]) {
		return nil, ErrInvalidToken
	}

	iv := payload[9 : 9+aes.BlockSize]
	ct := payload[25:macOffset]

	block, err := aes.NewCipher(f.encKey[:])
	if err != nil {
		return nil, err
	}

	padded := make([]byte, len(ct))
	cipher.NewCBCDecrypter(block, iv).CryptBlocks(padded, ct)
	return pkcs7Unpad(padded, aes.BlockSize)
}

func pkcs7Pad(data []byte, blockSize int) []byte {
	pad := blockSize - (len(data) % blockSize)
	out := make([]byte, len(data)+pad)
	copy(out, data)
	for i := len(data); i < len(out); i++ {
		out[i] = byte(pad)
	}
	return out
}

func pkcs7Unpad(data []byte, blockSize int) ([]byte, error) {
	if len(data) == 0 || len(data)%blockSize != 0 {
		return nil, ErrInvalidToken
	}
	pad := int(data[len(data)-1])
	if pad < 1 || pad > blockSize || pad > len(data) {
		return nil, ErrInvalidToken
	}
	for i := len(data) - pad; i < len(data); i++ {
		if int(data[i]) != pad {
			return nil, ErrInvalidToken
		}
	}
	return data[:len(data)-pad], nil
}
