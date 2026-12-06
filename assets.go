package begining

import "embed"

// StaticFS embeds the desktop and mobile static frontend assets.
//
//go:embed static
var StaticFS embed.FS
