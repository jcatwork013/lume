// Package web embeds the built React frontend so the Go binary is fully
// self-contained — no static files need to be shipped alongside it.
package web

import (
	"embed"
	"io/fs"
)

//go:embed all:dist
var embedded embed.FS

// Dist returns the built frontend as a file system rooted at the dist directory.
func Dist() (fs.FS, error) {
	return fs.Sub(embedded, "dist")
}
