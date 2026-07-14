---
name: confraria-design
description: Use this skill to generate well-branded interfaces and assets for Confraria Pedra Branca (a members' club + consortium management platform), either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick reference
- **Brand:** Confraria Pedra Branca — dark, quiet-luxury members' club. UI language is **Portuguese (pt-BR)**.
- **Signature color:** gold/dourado `#bda970` (primary); deep blue `#293241` for action CTAs.
- **Surfaces:** near-black dark theme only — bg `#0c0a09`, card `#262626`. Never flat backgrounds (radial vignette `--bg-radial`).
- **Type:** Archive (uppercase display/wordmark), Inter (UI/body), Cormorant Garamond (serif taglines).
- **Radius:** 16px cards, pill badges. **Icons:** Lucide.
- Link `styles.css` for all tokens. Mount components via `window.DesignSystem_fb20fd` after loading `_ds_bundle.js`.
