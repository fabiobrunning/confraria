# Confraria Pedra Branca — Design System

A design system for **Confraria Pedra Branca**, a members' club and business
networking community in Santa Catarina, Brazil. Its flagship product is a
**consortium (consórcio) management platform** — a private, admin-driven web app
where the club registers members, companies, consortium groups and quotas, runs
draws (sorteios), and tracks business deals between members.

The aesthetic is **dark, quiet luxury**: near-black backgrounds, a single
signature **gold (dourado #bda970)**, a deep-blue action accent, and an
interlocking monogram. The interface language is **Portuguese (pt-BR)**.

## Sources

This system was reverse-engineered from the product codebase. Explore these to
build more accurate designs:

- **GitHub:** https://github.com/fabiobrunning/confraria — Next.js 14 (App
  Router) + TypeScript + Supabase + **shadcn/ui** + Tailwind CSS. Design tokens
  live in `app/globals.css`; the brand logos in `Logos/`; the local display font
  in `public/fonts/Archive.otf`.
- **Website:** https://confrariapedrabranca.com.br/

> Tokens, logos, and the Archive font in this system are copied verbatim from
> that repo. If you have access, read `app/globals.css` and `tailwind.config.ts`
> for the canonical source.

---

## Content Fundamentals

How Confraria writes — copy is **Brazilian Portuguese, formal-but-warm**, the
register of a private club addressing its members.

- **Language:** Always pt-BR in the UI. (Code, variables and commits stay in
  English.) Includes accents — *Consórcio, Administração, Transações, Pré-Cadastro, Sorteio*.
- **Voice:** Institutional and welcoming. The app greets with
  *"Bem-vindo ao Sistema"* and *"Sistema de Gestão de Consórcios"*. Uses **você**
  (not *tu*), and the club refers to itself by name ("a Confraria Pedra Branca").
- **Casing:** Display titles and the wordmark are **UPPERCASE** (CONFRARIA).
  Section labels in the sidebar are uppercase micro-caps (MEU ESPAÇO,
  ADMINISTRAÇÃO). Body and labels are sentence case. Buttons are sentence case
  imperatives: *Entrar, Salvar, Novo Membro, Esqueci a senha*.
- **Domain vocabulary:** *Membros, Empresas, Grupos e Cotas, Cotas Ativas,
  Contemplada, Interessados, Pré-Cadastro, Sorteio, Transações de Negócios.*
- **Tone of helper text:** plain and instructional —
  *"Use o menu lateral para navegar entre as diferentes seções do sistema."*
- **Emoji:** Essentially none in the app UI. (The public WhatsApp-style prospect
  flow uses a 🤝 in its avatar — an exception, not the rule.) Don't use emoji as
  iconography; use Lucide icons.
- **Vibe:** Exclusive, trustworthy, understated. Think concierge, not startup.

---

## Visual Foundations

- **Theme:** Single unified **dark** theme — there is no light mode in the app
  (the only light surfaces are the login card and the public chat flow).
- **Background:** Never flat. The app shell uses a **radial vignette**
  (`--bg-radial`, charcoal → black). Marketing/hero surfaces use a subtle
  **gold mesh** of low-opacity radial glows (`--bg-mesh`). The member area also
  layers faint 2px horizontal scanlines for texture.
- **Color:** Near-black stone surfaces stacked by elevation
  (bg `#0c0a09` → sidebar `#1d1d20` → card `#262626` → muted `#34353b`).
  **Gold `#bda970`** is the signature brand color (primary). **Deep blue
  `#293241`** is the action accent used for primary CTAs (login/submit).
  Semantics are soft pastels: success mint `#8ad6a6`, destructive rose `#f0bebe`,
  a lilac focus ring `#c1adf0`. Muted text is a warm **bege `#d4c9b8`**.
- **Type:** Three families. **Archive** (bold condensed, local OTF) for the
  wordmark and big uppercase titles; **Inter** for all UI/body; **Cormorant
  Garamond** (serif, italics available) for elegant taglines. See `tokens/typography.css`.
- **Spacing:** 4px base scale. Card padding is 24px (`--space-6`).
- **Radius:** Generous — `--radius: 1rem` (16px) for cards, 14px for buttons/
  inputs, full pill for badges and avatars. Nothing sharp-cornered.
- **Cards:** Dark surface `#262626`, **1px subtle border** (`#2c2c2e`), 16px
  radius, soft deep shadow. No colored left-border accents.
- **Shadows:** Deep and soft on the dark canvas (`--shadow-sm…2xl`). A signature
  **gold glow** (`--glow-gold`) is reserved for hero CTAs / focus moments.
- **Borders:** Hairline, low-contrast (`#545659` structural, `#2c2c2e` subtle).
- **Hover states:** Buttons darken (`primary/90`), sidebar items get a muted
  fill (`--sidebar-hover`); hero buttons lift `translateY(-2px)` with a gold
  glow and a sweeping sheen. Cards may lift/scale slightly.
- **Press / active:** Color shift; the marketing buttons use a subtle lift, not
  a shrink.
- **Focus:** 2px accent outline + a lilac ring glow (`--ring #c1adf0`).
- **Motion:** Smooth `cubic-bezier(0.4,0,0.2,1)` for most transitions; a subtle
  bounce `cubic-bezier(0.34,1.56,0.64,1)` for toggles. Marketing has gentle
  fade-in-up, float, and pulse-glow keyframes. Respects `prefers-reduced-motion`.
- **Transparency / blur:** Top bars and overlays use translucent black +
  `backdrop-filter: blur`. A `.glass` utility (3% white, 10px blur) exists for
  floating panels.
- **Imagery vibe:** Logo-forward and monochrome; warm, dark, premium. No stock
  photography in the admin app.

---

## Iconography

- **Primary set: [Lucide](https://lucide.dev)** (`lucide-react` `^0.462.0` in the
  app). Stroke icons, ~1.5–2px weight, 24px nav / 20px buttons / 16px inline.
  Specimen cards and UI kits load Lucide from CDN
  (`unpkg.com/lucide@0.462.0`). Examples in use: `users`, `building-2`, `coins`,
  `trending-up`, `calendar`, `user-check`, `user-plus`, `log-out`, `chevron-left/right`,
  `eye` / `eye-off`, `bell`, `search`, `loader-2`.
- The repo also ships an optional `Icon` component that references a separate
  "10,000 Free Icons — Gradient" SVG set from `public/icons/gradient/`, but the
  shipping UI overwhelmingly uses **Lucide**. Treat Lucide as the system default.
- **Emoji / unicode as icons:** No. (One 🤝 appears in the public chat avatar —
  not part of the system.)
- **Brand marks:** in `assets/logos/` — full wordmark (`logo_confraria_*`) and
  the interlocking monogram (`icone_*`), in white (`_br`) and black (`_pr`),
  PNG + SVG. The monogram is the app icon/favicon.

---

## Index

**Foundations**
- `styles.css` — global entry (import this one file).
- `tokens/colors.css` · `typography.css` · `spacing.css` · `fonts.css` · `base.css`
- `guidelines/*.card.html` — foundation specimen cards (Colors, Type, Spacing, Brand).

**Components** (`window.DesignSystem_fb20fd`) — `components/core/`
- `Button`, `Badge`, `Card` (+ sub-parts), `Input`, `Avatar`, `StatCard`, `Switch`, `Tabs`.

**UI Kits**
- `ui_kits/landing/` — **cinematic landing hero** (glassmorphism, HUD, gold glow). The flagship marketing screen.
- `ui_kits/admin/` — interactive admin console: Login → Dashboard, Membros, Grupos e Cotas. See each kit's `README.md`.

**Assets** — `assets/logos/` (wordmark + monogram, br/pr, png/svg), `assets/fonts/Archive.otf`.

**Other** — `SKILL.md` (portable Agent Skill manifest).
