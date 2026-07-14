# UI Kit — Confraria Pedra Branca · Admin Console

High-fidelity recreation of the members-club consortium management app
(`fabiobrunning/confraria`, Next.js + shadcn/ui). Dark, gold-accented admin
interface in Portuguese (pt-BR).

## Screens
- **Login** (`KitLogin.jsx`) — white card on black, monogram, phone + password, deep-blue "Entrar" CTA.
- **Dashboard** (`KitViews.jsx` → `KitDashboard`) — four metric `StatCard`s, welcome card, business-transactions tiles.
- **Membros** (`KitViews.jsx` → `KitMembers`) — searchable member directory with avatars, role + status badges.
- **Grupos e Cotas** (`KitGroups.jsx`) — consortium group cards with quota-fill progress and next-draw date.

## Shell
- `KitSidebar.jsx` — 256px dark sidebar: logo, "Meu Espaço" + "Administração" sections, lilac active state, Lucide icons.
- `index.html` — wires auth → sidebar nav (Dashboard / Membros / Grupos), top bar with breadcrumb + avatar. Other nav items show a placeholder.

## Built on
Design-system primitives via `window.DesignSystem_fb20fd` (Button, Badge, Card, StatCard, Avatar, Tabs, Input) + Lucide icons (CDN). Open `index.html`; log in with the prefilled credentials to enter the console.

Source of truth: https://github.com/fabiobrunning/confraria
