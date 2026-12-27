# Forma Design Guidelines

> Permanent visual, typographic, colour, indicator, and layout specification for **Forma**.  
> Every UI change in this repository must follow these guidelines.

---

## 1. Visual Philosophy & Identity

Forma is a private, long-term personal learning and knowledge workspace. Its interface must feel calm, deliberate, structured, and intentionally crafted by an experienced human product designer.

**Selective Inspiration (without copying branding or interfaces):**

- **Linear** — crisp hierarchy, keyboard-first precision, understated density, subtle borders over heavy boxes.
- **Things 3** — calm breathing room, purposeful task structure, quiet completion clarity.
- **Notion** — flexible content-first surfaces and clean document structure.
- **Craft** — refined typography and attentive spacing around reading and writing.
- **Apple Notes** — immediate capture, minimal chrome, tactile simplicity.
- **Readwise Reader** — focused reading ergonomics and distraction-free study views.
- **Raycast** — fast, deterministic command-palette interaction (`Ctrl + K`).

Forma has its own original visual identity: warm paper-like neutral canvas, crisp ink typography, restrained cobalt-blue action accent, and semantic status colours used strictly for meaning.

---

## 2. Light Theme Colour System

### Light Theme Colour Tokens

| Token                | CSS Variable               | Hex       | Role                                                       |
| -------------------- | -------------------------- | --------- | ---------------------------------------------------------- |
| Workspace background | `--color-bg-main`          | `#FCFCFA` | Primary workspace canvas                                   |
| Sidebar background   | `--color-bg-sidebar`       | `#F3F3F0` | Navigation rail & secondary panels                         |
| Raised surface       | `--color-bg-surface`       | `#FFFFFF` | Elevated sheets, popovers, primary inputs, focused panels  |
| Hover background     | `--color-bg-hover`         | `#EBECE8` | Subtle neutral interactive hover state                     |
| Selected navigation  | `--color-nav-selected`     | `#E6EAF5` | Active navigation background tint                          |
| Primary text         | `--color-text-primary`     | `#222320` | Headings, body copy, primary labels                        |
| Secondary text       | `--color-text-secondary`   | `#656761` | Metadata, timestamps, muted descriptions                   |
| Primary accent       | `--color-accent-primary`   | `#3459B7` | Primary actions, active focus rings, selected icons        |
| Completed            | `--color-status-completed` | `#397354` | Completed goals, finished items, positive status           |
| Pending              | `--color-status-pending`   | `#996515` | Due soon, in-review, pending reminders                     |
| Overdue              | `--color-status-overdue`   | `#B2473E` | Overdue deadlines, validation errors, destructive warnings |
| Divider / Borders    | `--color-border`           | `#E5E6E1` | Hairline dividers, structural boundaries                   |

### Contrast & Accessibility Validation Notes

All foreground/background pairings must meet WCAG 2.1 AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text and non-text UI indicators):

- `#222320` exceeds `13:1` across `#FFFFFF`, `#FCFCFA`, `#F3F3F0`, `#EBECE8`, and `#E6EAF5` (WCAG AAA).
- `#656761` exceeds `4.7:1` across `#FFFFFF` (`5.73:1`), `#FCFCFA` (`5.58:1`), `#F3F3F0` (`5.15:1`), `#EBECE8` (`4.83:1`), and `#E6EAF5` (`4.76:1`) (WCAG AA).
- `#3459B7` exceeds `5.3:1` across `#FFFFFF` (`6.44:1`), `#FCFCFA` (`6.27:1`), `#F3F3F0` (`5.80:1`), and `#E6EAF5` (`5.36:1`), and `#FFFFFF` text on `#3459B7` is `6.44:1` (WCAG AA).
- `#397354` and `#B2473E` exceed `4.5:1` across all workspace, sidebar, hover, and selected surfaces.
- `#996515` passes AA on `#FFFFFF` (`4.97:1`) and `#FCFCFA` (`4.84:1`). When rendering pending text directly on `#F3F3F0`, darken slightly (e.g., `#875811`) or place it inside a `#FFFFFF` surface so contrast remains comfortably above `4.5:1`.
- `#E5E6E1` is intended for hairline structural dividers. Interactive form controls and focus states must use darker border tokens or `#3459B7` focus rings so interactive boundaries remain clearly perceptible (`>= 3:1`).
- Never rely on colour alone to communicate meaning — pair semantic colours with text labels, icons, or structural cues.

### Colour Usage Rules

- Maintain predominantly neutral surfaces (`#FCFCFA`, `#F3F3F0`, `#FFFFFF`).
- Use `--color-accent-primary` (`#3459B7`) selectively for high-signal interactive actions and focus indicators.
- Use semantic colours (`completed`, `pending`, `overdue`) only when communicating real state.
- Do not assign a different bright colour to every section, subject, or module.
- Avoid unnecessary decorative colour blocks or tinted backgrounds.
- Maintain colour consistency across every route and view.

---

## 3. Typography

| Role                | Font Family      | CSS Variable   | Usage                                                                                           |
| ------------------- | ---------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| Primary UI          | `Geist`          | `--font-sans`  | Navigation, controls, tables, lists, UI labels, forms                                           |
| Editorial / Reading | `Source Serif 4` | `--font-serif` | Long-form notes, study reader content, thoughtful headings where editorial tone fits            |
| Code / Technical    | `JetBrains Mono` | `--font-mono`  | Code snippets, keyboard shortcuts, technical metadata, timestamps where tabular precision helps |

### Typography Rules

- **Prefer locally hosted fonts** (bundled via `@fontsource` packages into the build so there are zero external font CDN calls or tracking, and offline PWA mode retains full typography).
- Use purposeful font weights (`400` regular, `500` medium, `600` semibold) and clear typographic scale.
- Avoid oversized hero headings inside a workspace tool.
- Maintain comfortable, readable information density and line lengths (`60ch–72ch` for long-form prose).
- Use `tabular-nums` (`font-variant-numeric: tabular-nums`) for study timers, dates, storage metrics, and aligned counts.

---

## 4. Strictly Avoid

Do **not** introduce any of the following into Forma:

1. Generic purple and blue AI gradients.
2. Glassmorphism (`backdrop-filter: blur(...)` chrome over decorative backgrounds).
3. Neon colours.
4. Glowing effects or coloured box-shadow halos.
5. Excessive rounded corners.
6. Excessive pill-shaped badges.
7. Random coloured circles.
8. Decorative dots in component or card corners.
9. Unnecessary floating indicators.
10. Green online dots without meaningful real-time status purpose.
11. Fake notification counters.
12. Fake live indicators.
13. Placing every icon inside a coloured square.
14. Excessive card-based layouts.
15. Identical grids of oversized dashboard cards.
16. Decorative sparkles.
17. Random emojis in UI chrome.
18. Decorative background shapes or blobs.
19. Meaningless statistics or vanity counters.
20. Unnecessary progress rings.
21. Excessive shadows.
22. Excessive empty whitespace that wastes workspace density.
23. Excessive or bouncy animations.
24. Generic welcome banners.
25. AI-generated marketing language.
26. Unnecessary inspirational quotes.

---

## 5. Indicator Rules

Every indicator in Forma must communicate real, actionable information:

- **Active navigation:** use a subtle neutral background tint and clear medium/semibold text weight.
- **Notifications / badges:** display counts only when an actionable count actually exists (never display `0` or fake counts).
- **Progress:** prefer thin, restrained linear progress bars over circular rings.
- **Priority:** use understated text labels or a minimal monochrome icon.
- **Completion:** use clean, accessible checkboxes (`<input type="checkbox">` or accessible button/checkbox primitives).
- **Overdue tasks:** use a muted red (`#B2473E`) date/label paired with clear text.
- **Resource types:** use consistent monochrome Lucide icons.
- **Consistent icon sizing:** standardize icon dimensions across the interface (`14px` / `h-3.5 w-3.5` for inline metadata and status indicators, `16px` / `h-4 w-4` for buttons, menu triggers, and list controls, `20px` / `h-5 w-5` for primary navigation marks) with consistent stroke weight.
- **Loading states:** use restrained neutral skeleton placeholders or subtle inline loading labels.
- **Success feedback:** use temporary, unobtrusive inline feedback or quiet toasts without obstructing content.
- **Clean corners:** do not attach decorative dots, badges, or ornaments to component corners.
- **Accessible encoding:** never rely on colour alone — always pair status colour with text, icon, or state semantics.

---

## 6. Layout & Responsive Interaction Rules

- **Spacing system:** use consistent `4px`-based spacing increments (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`).
- **Corner radii:** use restrained corner radii (`4px`–`8px` for controls and panels; avoid large pill/bubble shapes on containers).
- **Hierarchy through structure:** rely on `1px` borders (`#E5E5E0`), spacing, and typography before shadows.
- **Lists & tables over card grids:** avoid wrapping every item in a card; prefer crisp aligned lists, tables, split panes, and structured sections.
- **Comfortable information density:** show enough context to work efficiently without clutter.
- **Responsive by design (desktop, tablet, mobile):**
  - Design mobile workflows independently (e.g., bottom action sheets, camera-first quick capture in folders, slide-over navigation drawer) rather than merely shrinking desktop columns.
  - Ensure touch targets meet at least `44px × 44px` on touch screens.
  - Support full keyboard navigation, visible focus outlines, and logical tab order on desktop.
- **Purposeful motion:** keep transitions subtle, fast (`120ms–180ms`), and strictly tied to spatial clarity; honour `@media (prefers-reduced-motion: reduce)`.
