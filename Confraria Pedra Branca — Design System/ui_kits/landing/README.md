# UI Kit — Confraria Pedra Branca · Cinematic Landing

Flagship marketing hero in an elevated, cinematic style: glassmorphism cards
with corner crop-marks, a warm gold "sun" glow behind the brand monogram, a
left icon rail, a pill tab bar, and HUD telemetry — over an atmospheric dark
scene (warm radial glow, faint perspective grid, grain, oversized monogram
watermark).

## File
- `index.html` — self-contained React + Lucide screen. Interactive: the bottom
  pill tabs (Membros / Empresas / Comunidade) swap the central focal card; the
  left icon rail highlights on hover; the telemetry clock is live.

## Design notes
- **Background is pure CSS** (no photographic render): `--bg`-style warm glow +
  masked grid + SVG grain + low-opacity monogram. Swap in a real cinematic
  render behind `.scene` if available.
- **Glass:** `rgba(255,255,255,.045)` + `backdrop-filter: blur(14px)` + 1px hairline.
- **Corner brackets:** the `<Brackets>` helper draws four L-shaped marks — a
  reusable HUD motif.
- Type: thin (300) wide-tracked uppercase headline (cinematic), Cormorant serif
  for the focal card title, mono micro-labels for HUD.

Built on design tokens via `styles.css`. Intended viewport **1280×820**.
Inspiration: dark cinematic product/landing references provided by the user.
