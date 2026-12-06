package crypto

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"runtime"
	"strconv"
	"strings"

	"golang.org/x/crypto/scrypt"
)

const (
	defaultScryptN = 16384
	defaultScryptR = 8
	defaultScryptP = 1
	scryptKeyLen   = 32
)

var scryptSem = make(chan struct{}, max(2, runtime.NumCPU()))

// HashPasswordScrypt produces Python store.py compatible `scrypt$16384$8$1$<salt_hex>$<dk_hex>`.
func HashPasswordScrypt(password string) (string, error) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}

	scryptSem <- struct{}{}
	dk, err := scrypt.Key([]byte(password), salt, defaultScryptN, defaultScryptR, defaultScryptP, scryptKeyLen)
	<-scryptSem
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("scrypt$%d$%d$%d$%s$%s",
		defaultScryptN, defaultScryptR, defaultScryptP,
		hex.EncodeToString(salt), hex.EncodeToString(dk),
	), nil
}

// VerifyPasswordScrypt verifies a password against a stored scrypt hash in constant time.
func VerifyPasswordScrypt(password, stored string) bool {
	if stored == "" || !strings.HasPrefix(stored, "scrypt$") {
		return false
	}
	parts := strings.Split(stored, "$")
	if len(parts) != 6 {
		return false
	}
	n, errN := strconv.Atoi(parts[1])
	r, errR := strconv.Atoi(parts[2])
	p, errP := strconv.Atoi(parts[3])
	if errN != nil || errR != nil || errP != nil || n <= 1 || r <= 0 || p <= 0 {
		return false
	}
	salt, errS := hex.DecodeString(parts[4])
	expected, errD := hex.DecodeString(parts[5])
	if errS != nil || errD != nil || len(expected) == 0 {
		return false
	}

	scryptSem <- struct{}{}
	actual, err := scrypt.Key([]byte(password), salt, n, r, p, len(expected))
	<-scryptSem
	if err != nil {
		return false
	}
	return hmac.Equal(actual, expected)
}

// HashTokenSHA256 returns the lowercase hex SHA-256 digest of a raw portal token.
func HashTokenSHA256(rawToken string) string {
	sum := sha256.Sum256([]byte(rawToken))
	return hex.EncodeToString(sum[:])
}
