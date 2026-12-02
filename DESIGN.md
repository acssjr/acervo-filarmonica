---
name: "Acervo Digital — Sociedade Filarmônica 25 de Março"
description: "Warm burgundy, brushed brass, and archival parchment design system uniting a 158-year Bahian philharmonic archive with Cloudflare Edge software."
colors:
  institutional-burgundy: "#722F37"
  deep-claret: "#5C1A1B"
  deep-burgundy: "#3D1518"
  wine-deep: "#380B10"
  wine-glass: "rgba(54, 29, 34, 0.86)"
  institutional-gold: "#D4AF37"
  brushed-brass: "#CFA73C"
  sunlit-brass: "#E0BB56"
  burnished-gold: "#AA8C2C"
  antique-brass: "#C4A566"
  champagne-gold: "#F4E4BC"
  coral-action: "#E85A4F"
  live-emerald: "#34D399"
  error-crimson: "#E74C3C"
  archival-parchment: "#F8F6F2"
  pure-surface: "#FFFFFF"
  parchment-border: "#EEEBE6"
  ink-charcoal: "#1A1A1A"
  ink-slate: "#5A5A5A"
  charcoal-canvas: "#121212"
  charcoal-card: "#1E1E1E"
  charcoal-border: "#2A2A2A"
  dark-ink-secondary: "#A0A0A0"
  wine-obsidian: "#170808"
  obsidian-panel: "#14090A"
  wine-surface: "#250E11"
  archival-ivory: "#F5EDE6"
  warm-parchment-ink: "#CFC0B4"
  muted-parchment: "#A69588"
typography:
  display:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "clamp(42px, 5.12vw, 76px)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "clamp(32px, 3.6vw, 52px)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.028em"
  title:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.02em"
  body:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.56
    letterSpacing: "normal"
  label:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.02em"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
rounded:
  xs: "8px"
  sm: "12px"
  md: "16px"
  base: "18px"
  lg: "24px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  base: "20px"
  lg: "24px"
  xl: "40px"
  section-tight: "clamp(36px, 4vw, 56px)"
  section: "clamp(64px, 7vw, 112px)"
components:
  button-brass:
    backgroundColor: "{colors.brushed-brass}"
    textColor: "{colors.wine-obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 26px"
  button-brass-hover:
    backgroundColor: "{colors.sunlit-brass}"
    textColor: "{colors.wine-obsidian}"
  button-wine-glass:
    backgroundColor: "{colors.wine-glass}"
    textColor: "{colors.archival-ivory}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
  button-wine-glass-hover:
    backgroundColor: "{colors.deep-claret}"
    textColor: "{colors.archival-ivory}"
  chip-family:
    backgroundColor: "transparent"
    textColor: "{colors.warm-parchment-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  chip-family-active:
    backgroundColor: "{colors.brushed-brass}"
    textColor: "{colors.wine-obsidian}"
  chip-instrument:
    backgroundColor: "{colors.wine-surface}"
    textColor: "{colors.archival-ivory}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "7px 12px"
  card-file:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.base}"
    padding: "14px"
  card-file-dark:
    backgroundColor: "{colors.charcoal-card}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.base}"
    padding: "14px"
  card-featured:
    backgroundColor: "{colors.institutional-burgundy}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.lg}"
    padding: "20px"
  input-search:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-charcoal}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  nav-bottom-glass:
    backgroundColor: "{colors.deep-burgundy}"
    textColor: "{colors.institutional-gold}"
    rounded: "{rounded.pill}"
    height: "80px"
    padding: "0 10px"
  nav-desktop-sidebar:
    backgroundColor: "{colors.deep-claret}"
    textColor: "{colors.champagne-gold}"
    width: "260px"
    padding: "24px 0"
  workbench-parser:
    backgroundColor: "{colors.obsidian-panel}"
    textColor: "{colors.archival-ivory}"
    rounded: "{rounded.md}"
    padding: "22px"
---

# Design System: Acervo Digital — Sociedade Filarmônica 25 de Março

## Overview

**Creative North Star: "The Living Brass & Archival Stand"**

The visual language of Acervo Digital translates a 158-year-old Bahian philharmonic (founded in 1868 in Feira de Santana) into bespoke, high-craft software without slipping into museum sepia or generic SaaS templates. Its materials come straight from the bandstand: institutional burgundy uniforms, brushed brass instruments, warm sheet-music parchment, and nocturnal parade lighting. Every surface is organized around real musical proof—live catalog numbers, authentic band photography, historical composer portraits, and instrument-exact parts (*dobrados*, *marchas*, *Bombardino C* vs. *Bombardino Bb*).

One brand world spans two deliberate surface registers. The **operational workspace** (authenticated musician and maestro screens) defaults to calm archival parchment (`#F8F6F2`) with a neutral dark mode (`#121212`), anchored by deep claret desktop sidebars (`#5C1A1B` to `#3D1518`) and translucent burgundy liquid-glass mobile docks. The **institutional showcase** (`/sobre` and `/institucional`) lowers the lights into a continuous wine-obsidian stage (`#170808` bleeding into `#380B10`) ruled by a vertical brushed-brass `1868 → 2026` timeline spine and razor-thin gold hairlines.

This system explicitly rejects cold startup blues, synthetic violet gradients, generic SaaS card grids, decorative eyebrows above headlines, and stock photography.

**Key Characteristics:**
- Dual-register architecture united by institutional claret (`#5C1A1B`), burgundy (`#722F37`), and brass gold (`#D4AF37` / `#CFA73C`)
- Single geometric sans voice (`Plus Jakarta Sans`) spanning monumental `800`-weight display headlines and dense mobile sheet-music lists
- Translucent burgundy Liquid Glass controls with crisp top specular rims on mobile docks, login modals, and showcase CTAs
- Architectural `1px` translucent gold hairlines and tabular figures (`font-variant-numeric: tabular-nums`) replacing heavy decorative card boxes on the institutional stage
- Grounded institutional proof using real band photography, monochrome-to-warm-hover historical portraits, and live Cloudflare Edge API telemetry

## Colors

Warm institutional burgundy and brass gold anchor two complementary surface registers—light archival parchment and neutral charcoal for daily musician workflows, and wine-obsidian velvet for the public institutional showcase.

### Primary
- **Institutional Burgundy** (`#722F37`): Top highlight of featured repertoire cards, profile banners, and active repertoire headers in the operational app.
- **Deep Claret** (`#5C1A1B`): Chromatic bridge shared by both registers—light-mode icon accent foreground, desktop sidebar top stop, featured card base, and institutional wine mid-tone.
- **Deep Burgundy** (`#3D1518`): Anchoring base of the desktop sidebar gradient, modal share cards, and dark text on solid gold badges.
- **Wine Deep** (`#380B10`): Radial velvet stage light behind the institutional hero and wine-tinted showcase chapters.
- **Wine Glass** (`rgba(54, 29, 34, 0.86)`): Translucent burgundy fill for secondary institutional pill buttons paired with `12px` backdrop blur.

### Secondary
- **Institutional Gold** (`#D4AF37`): Normative brass accent across light and dark operational themes—active navigation icons, download actions, ranking badges, and animated featured-card borders.
- **Brushed Brass** (`#CFA73C`): Showcase primary CTA fill (graded from `#E3C25A` to `#BC922B`), active parser workbench tab, active instrument family filter, and vertical timeline spine.
- **Sunlit Brass** (`#E0BB56`): Bright metallic highlight for hover brightness and institutional overlay scrollbar interaction.
- **Burnished Gold** (`#AA8C2C`): High-contrast dark brass reserved for `:focus-visible` outlines, input carets, and WCAG AA accents on light parchment (`#8B6914` / `#B8960C` for numeric stats and light search focus).
- **Antique Brass** (`#C4A566`): Quiet metallic ink for brand subtitles, spine rail labels, and technical metadata on obsidian.
- **Champagne Gold** (`#F4E4BC`): Luminous warm-cream highlight for login headings, login inputs, featured card icons, and gold border shimmer peaks.

### Tertiary
- **Coral Action** (`#E85A4F`): Operational interactive highlight (`--primary`) used for active favorite hearts and focused search icons in dark mode.
- **Live Emerald** (`#34D399`): Real-time API sync dot on the institutional telemetry bar (paired with `#22C55E` / `#4ADE80` for online status pills and positive trend arrows in the app).
- **Error Crimson** (`#E74C3C`): Destructive action hovers and validation error outlines.

### Neutral
- **Archival Parchment** (`#F8F6F2`): Default light-mode page canvas across operational app screens.
- **Pure Surface** (`#FFFFFF`): Elevated light-mode cards, search inputs, and dark-mode primary typography.
- **Parchment Border** (`#EEEBE6`): Hairline borders separating cards, inputs, and segmented controls in light mode.
- **Ink Charcoal** (`#1A1A1A`): Primary typography on light parchment and secondary container background in operational dark mode.
- **Ink Slate** (`#5A5A5A`): Secondary descriptions and form labels on light parchment.
- **Charcoal Canvas** (`#121212`): Primary operational dark-mode page background (`[data-theme="dark"]`).
- **Charcoal Card** (`#1E1E1E`): Operational dark-mode card and panel container (`#262626` on hover).
- **Charcoal Border** (`#2A2A2A`): Structural divider strokes in operational dark mode.
- **Dark Ink Secondary** (`#A0A0A0`): Secondary labels and captions on dark operational surfaces.
- **Wine Obsidian** (`#170808`): Full-bleed canvas of the institutional showcase and high-contrast ink inside gold pill buttons.
- **Obsidian Panel** (`#14090A`): Recessed container surface for the interactive parser workbench and hardware showcase frames.
- **Wine Surface** (`#250E11`): Raised wine-obsidian tab strip and instrument chip base.
- **Archival Ivory** (`#F5EDE6`): Primary display, heading, and emphasized label ink on the dark institutional stage.
- **Warm Parchment Ink** (`#CFC0B4`): Body leads, specifications, and readable prose on wine-obsidian surfaces.
- **Muted Parchment** (`#A69588`): Quiet genre descriptions and footer attribution lines on obsidian.

### Named Rules
**The Two-Register Chromatic Bridge Rule.** The operational workspace (`#F8F6F2` light / `#121212` dark) and the institutional stage (`#170808` obsidian / `#380B10` deep wine) stay visually unified through Deep Claret (`#5C1A1B`) and institutional gold (`#D4AF37` in app chrome, `#CFA73C` on the dark stage), never introducing cool blues or synthetic violet gradients as primary brand fills.

**The Brass-As-Signal Rule.** Gold (`#D4AF37` / `#CFA73C`) marks institutional authority, primary CTAs, active tabs, ranking badges, and `1px` architectural hairlines—never full-page background washes. Always pair gold fills with dark wine-obsidian ink (`#170808` or `#3D1518`), and step down to Burnished Gold (`#AA8C2C` / `#8B6914`) when setting small text or focus rings on light parchment.

## Typography

**Display Font:** Plus Jakarta Sans (with `sans-serif` fallback; loaded weights `400`, `500`, `600`, `700`, `800`)
**Body Font:** Plus Jakarta Sans (with `sans-serif` fallback)
**Label/Mono Font:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (strictly for raw filenames and folder paths in the parser workbench)

**Character:** A single geometric humanist sans-serif carries the entire product so heritage feels contemporary rather than theatrical. Authority comes from sharp weight contrast—tight-tracked `800`-weight headlines carved cleanly against calm `400`-weight prose and disciplined tabular numerals.

### Hierarchy
- **Display** (`800`, `clamp(42px, 5.12vw, 76px)` desktop / `clamp(34px, 9.5vw, 52px)` mobile, line-height `1.06`, tracking `-0.03em`): Monumental institutional hero statement leading directly into the first viewport without any eyebrow.
- **Headline** (`800`, `clamp(32px, 3.6vw, 52px)`, line-height `1.08`, tracking `-0.028em`, `text-wrap: balance`, max `21ch`): Institutional chapter openings and live telemetry counters (`clamp(32px, 3.4vw, 48px)`, line-height `1`).
- **Title** (`700`–`800`, `25px`–`28px`, line-height `1.15`–`1.2`, tracking `-0.02em`): Operational screen headers (`26px`–`28px`), login modal heading (`26px`), and institutional matrix/architecture subheadings (`25px`–`30px`).
- **Body** (`400`, `14.5px`–`16px` operational / `clamp(16px, 1.3vw, 19px)` institutional leads, line-height `1.56`–`1.58`, max measure `64ch` on long-form leads): Sheet titles (`15px`, `600`), composer subtitles (`13px`), feature descriptions (`14.5px`), and institutional narratives.
- **Label** (`600`–`700`, `11px`–`14px`, tracking `0.02em`–`0.12em`): Interactive buttons, navigation links, family filter pills (`13px`), instrument chips (`13px`), vertical spine chapter markers (`11px` uppercase), and bottom-nav labels (`10px` uppercase).
- **Mono** (`400`, `12.5px`–`13px`, line-height `1.45`): Verbatim PDF filenames and folder directory paths inside the parser workbench.

### Named Rules
**The Single-Voice Hierarchy Rule.** `Plus Jakarta Sans` carries every display headline, operational screen title, card, and control across both registers; build hierarchy through weight (`800` vs. `400`), scale, and tight negative display tracking (`-0.028em` to `-0.03em`) rather than introducing decorative display serifs.

**The Tabular Figures Rule.** Apply `font-variant-numeric: tabular-nums` to historical years (`1868`, `2026`), live API counters, sheet download metrics, and technical badges so numerals align cleanly across ruled columns and live updates.

**The Monospace-For-Artifacts Rule.** System monospace (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`) is reserved strictly for verbatim file-system artifacts such as raw PDF filenames and folder paths inside the parser workbench—never for editorial labels or marketing eyebrows.

## Layout

Both registers are built mobile-first for musicians checking parts on phones during rehearsals, expanding into anchored rail architectures on desktop.

- **Operational App Grid:** Below `768px`, screens flow single-column with `20px` horizontal gutters and `100px` bottom clearance for the floating dock (`categories-grid` runs 2 columns with `12px` gap; `sheets-grid` stacks with `10px` gap). From `768px` to `1023px`, `#root` centers at `max-width: 800px` with `20px 40px` padding, 4-column category grids, and 2-column sheet grids. At `1024px+`, a fixed `260px` burgundy desktop sidebar pins to the left while `.desktop-main` fills `calc(100% - 260px)` with `24px 40px` padding (`24px 60px` at `1400px+`) and 3-column sheet grids (`16px` gap).
- **Institutional Spine Architecture:** On desktop (`1024px+`), the hero occupies a structured `1376 / 768` widescreen stage anchored by a `10%`-wide left timeline rail carrying the continuous `2px` brushed-gold spine (`1868` → diamond → `2026`) and a `1px` right rail divider (`rgba(210, 168, 58, 0.26)`). Below the fold, every chapter preserves that `10.6%` left offset with a `max-width: 1220px` content column, vertical chapter diamond nodes on the rail, `clamp(64px, 7vw, 112px)` vertical rhythm (`clamp(36px, 4vw, 56px)` for the tight telemetry band), and 4-column ruled grids for live telemetry, Cloudflare architecture nodes, and historical composer portraits.
- **Responsive Collapse (`<= 1023px`):** On tablet and mobile, the institutional left rail collapses into a compact horizontal `1868 — ◆ — 2026` hairline bar above the headline, desktop navigation links hide in favor of the crest + primary gold CTA pill, the hero transitions from fixed-ratio staging to a natural vertical stack with `20px` horizontal padding, telemetry and composer grids fold to 2 columns, and split showcases fold cleanly to 1 column.
- **Overlay Scrollbar Chrome:** Native scrollbars are hidden globally (`scrollbar-width: none`) and replaced by a fixed `12px`-track overlay thumb (`inset: 3px`, `5px` radius) that never reserves layout gutter, tinted burnished gold on hover and translucent brass (`rgba(210, 168, 58, 0.58)`) on the institutional route.

## Elevation & Depth

Acervo Digital uses a **hybrid depth model** tailored to each surface register: soft ambient shadows and liquid-glass specular rims lift operational controls, while the institutional showcase relies on `1px` translucent gold hairlines and warm wine radial lighting so content reads like an editorial chronicle rather than a stack of floating boxes.

### Shadow Vocabulary
- **Card Rest** (`box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06)` light / `0 2px 12px rgba(0, 0, 0, 0.3)` dark): Quiet baseline lift for operational cards (`FileCard`, elevated sheets).
- **Card Hover / Elevated** (`box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08)` light / `0 8px 30px rgba(0, 0, 0, 0.4)` dark): Hover response paired with `translateY(-2px)` on interactive cards.
- **Desktop Sidebar Depth** (`box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15)`): Directional edge separation cast by the fixed `260px` burgundy sidebar.
- **Liquid Glass Surface** (`box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.88)` light / `0 2px 12px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.11)` dark): Thin top specular rim creating translucent depth.
- **Floating Bottom Dock** (`box-shadow: 0 16px 36px rgba(45, 5, 5, 0.3), inset 0 1.5px 1px rgba(255, 235, 235, 0.3), inset 0 -1.5px 2px rgba(0, 0, 0, 0.4)` light / `0 20px 48px rgba(0, 0, 0, 0.7), inset 0 1.5px 1px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(0, 0, 0, 0.6)` dark): Deep ground shadow + dual top/bottom glass rim on the `blur(32px) saturate(160%)` mobile dock.
- **Login Glass Card** (`box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55), inset 0 1.5px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(0, 0, 0, 0.2)`): Centered floating modal over full-bleed band photography.
- **Foreground Hardware Cutout** (`filter: drop-shadow(0 28px 36px rgba(0, 0, 0, 0.65))`): Single directional stage shadow isolating the angled foreground iPhone above the band photograph in the institutional hero.

### Named Rules
**The Hairline-Over-Shadow Rule.** Below-the-fold institutional panels, telemetry grids, architecture pipelines, and hardware frames define depth through `1px` translucent gold hairlines (`rgba(210, 168, 58, 0.14)`–`0.24`) and warm radial wine light (`#380B10`) rather than heavy box shadows; reserve directional drop shadows solely for the floating foreground hero hardware plate.

**The Liquid-Glass Specular Rule.** Translucent burgundy controls—the floating mobile bottom navigation, login card, and secondary wine pill CTAs—combine `backdrop-filter: blur(12px–32px)` with a subtle top specular rim (`inset 0 1px–1.5px`) so photography and warm canvas light breathe through without turning milky white.

## Shapes

Form language pairs **generous tactile softness** in operational mobile chrome with **crisp architectural geometry** on the institutional stage:

- **Full Pills (`999px`, or `40px` on the `80px`-tall bottom dock):** Reserved for primary showcase actions (brushed-brass CTAs, wine-glass secondary CTAs), instrument family filter toggles, floating mobile navigation, and scrollbar thumbs.
- **Tactile Soft Cards (`18px`–`24px`):** Operational `FileCard` (`18px`), `FeaturedCard` (`20px`), and floating `LoginScreen` glass card (`24px`) carry generous rounded corners comfortable under mobile thumbs.
- **Architectural Showcase Frames (`14px`–`16px`):** Institutional hardware showcase frames, the parser workbench (`16px`), composer portrait frames, and real band gallery items (`14px`) tighten the radius slightly and lock onto crisp `1px` translucent gold borders (`rgba(210, 168, 58, 0.14)`–`0.36`).
- **Inputs, Thumbnails & Compact Badges (`8px`–`12px`):** Search bars, login inputs, header back buttons, and sheet thumbnails use `12px`; select triggers use `9px`; compact instrument chips, architecture icons, and category badges use `8px`.
- **Signature Diamond Motif (`45deg` rotated square):** `14px` hero spine diamond, `11px` chapter spine nodes, and `7px` mobile timeline diamond in linear gold gradient (`#E8C96A` → `#C69C34`) serve as the recurring chronological landmark along the `1868 → 2026` axis.

## Components

Every interactive component balances tactile press feedback (`scale(0.97)` on active, gentle `-1px` to `-2px` desktop hover lifts guarded by `@media (hover: hover)` on showcase routes), clear `2px solid` gold `:focus-visible` rings (`3px` offset), and full `prefers-reduced-motion` compliance.

### Buttons
Tactile and deliberate—metallic brass leads primary entry while translucent burgundy glass carries secondary navigation without competing.
- **Shape:** Full pill (`999px`) on institutional showcase CTAs and glass pill tags (`20px`); soft rounded (`10px`–`12px`) on compact operational icon buttons (`34px`–`40px`).
- **Primary (Brushed Brass):** Vertical metallic gradient (`#E3C25A` → `#CFA73C` → `#BC922B`) with Wine Obsidian ink (`#160808` / `#170808`), `700` weight, `14px 26px` padding, and inline right-arrow SVG.
- **Hover / Focus / Active:** Hover raises brightness (`brightness(1.07)`) on fine pointers (`180ms cubic-bezier(0.23, 1, 0.32, 1)`); active compresses cleanly (`scale(0.97)`, `160ms`); keyboard focus shows a `2px solid` gold outline (`#CFA73C` / `#AA8C2C`) with `3px` offset.
- **Secondary (Wine Glass):** Translucent burgundy (`rgba(54, 29, 34, 0.86)`) with `backdrop-filter: blur(12px)`, `1px solid rgba(168, 140, 134, 0.34)`, Archival Ivory ink (`#F5EDE6`), `14px 24px` padding; hover deepens to `rgba(74, 24, 34, 0.92)` with a gold hairline border (`rgba(210, 168, 58, 0.55)`).
- **Operational Action Buttons:** Soft tinted squares (`34px × 34px`, `10px` radius) using gold tint (`rgba(212, 175, 55, 0.1)` / `#D4AF37` dark, `#B8960C` light) for downloads and coral tint (`rgba(232, 90, 79, 0.14)` / `#E85A4F`) for active favorites.

### Chips
Quiet metadata markers and tactile filter toggles with explicit tonal distinction.
- **Family Filter Pills:** Full-pill (`999px`) outline buttons (`1px solid rgba(210, 168, 58, 0.24)`, `7px 14px` padding, `13px` weight `600`, Warm Parchment Ink `#CFC0B4`); pressed state (`aria-pressed="true"`) flips cleanly to solid Brushed Brass (`#CFA73C`) with Wine Obsidian ink (`#170808`).
- **Instrument Catalog Chips:** Rectangular micro-badges (`8px` radius, `7px 12px` padding, `rgba(92, 26, 27, 0.28)` fill, `1px solid rgba(210, 168, 58, 0.16)`, Archival Ivory text + `11px` Antique Brass family tag). Highlighted variants (such as independent *Bombardino C* / *Bombardino Bb* parts) shift to `rgba(210, 168, 58, 0.12)` with `rgba(210, 168, 58, 0.5)` borders.

### Cards / Containers
Structured archival vessels—clean parchment or dark glass in daily workflows, gold-rimmed obsidian frames on the institutional stage.
- **Operational File Card:** `18px` radius, `14px` padding, `14px` gap; pure white (`#FFFFFF`) with `1px solid #EEEBE6` border and light ambient shadow in light mode, switching to translucent dark glass (`rgba(255, 255, 255, 0.048)` → `0.018`, `blur(4px)`, `1px solid rgba(255, 255, 255, 0.07)`) in dark mode, with a `1px` top specular sheen. Left slot holds a `52px` deep-wine thumbnail (`#3D1517` → `#1A0608`, gold hairline border, optional `#D4AF37` ranking pill); right slot carries tabular download counts (`#D4AF37` dark / `#8B6914` light) and favorite/download actions.
- **Featured Repertoire Card:** `20px` radius (`20px` mobile / `24px` desktop padding) in `#722F37` → `#5C1A1B` burgundy gradient framed by a `2px` animated gold gradient border (`#D4AF37` / `#F4E4BC` / `#AA8C2C`), frosted glass `48px` icon tile, solid gold `DESTAQUE` badge (`#D4AF37` fill, `#3D1518` text), and subtle masked background texture.
- **Institutional Hardware & Portrait Frames:** `14px`–`16px` radius, `#120708`–`#1C0B0C` recessed surface, `1px` gold hairline border, and zero box shadow. Composer portraits (`4/5` aspect) rest in archival monochrome (`grayscale(100%) contrast(1.06)`) and warm gently on desktop hover (`grayscale(40%)`, `scale(1.03)`, `360ms`).

### Inputs / Fields
Clean, touch-friendly fields (`44px` minimum tap height on selects and mobile actions) with unambiguous gold or primary focus cues.
- **Search Bar:** `12px` radius, `12px 16px` padding, `1.5px solid` border (`#EEEBE6` / `#E0E0E0` light, `#2A2A2A` dark), `15px` input text, leading magnifying-glass icon, and `20px` circular clear button. Focus highlights the border (`#B8960C` light / `#E85A4F` dark) and adds a soft `3px` gold halo (`rgba(212, 175, 55, 0.15)`).
- **Custom Select & Dropdowns:** `9px` radius trigger (`min-height: 44px`, `10px 13px` padding, `13px` text) hovering/expanding to `--accent` (`#D4AF37`), opening a `12px` elevated menu (`0 10px 35px rgba(0, 0, 0, 0.24)`) with `44px` option rows and `12%` gold-tinted selected backgrounds.
- **Login Glass Input:** `12px` radius, `rgba(0, 0, 0, 0.22)` recessed fill, `13px 16px 13px 40px` padding, Champagne Gold (`#F4E4BC`) text, and validation borders shifting to gold (`rgba(212, 175, 55, 0.55)`) when a musician handle is verified.

### Navigation
Dual-platform navigation preserving burgundy and gold identity across mobile thumbs and desktop widescreens.
- **Mobile Floating Liquid-Glass Dock:** Fixed bottom pill (`max-width: 420px`, `height: 80px`, `40px` radius, `24px` bottom offset) with `backdrop-filter: blur(32px) saturate(160%)`, burgundy gradient glass fill, top/bottom specular bevels, and a `400ms cubic-bezier(0.175, 0.885, 0.32, 1.275)` hide/reveal spring. Active tabs glow softly with a `62px` radial gold halo behind `26px` icons and `10px` uppercase labels; the center `54px` circular Search button uses a curved glass lens holding a `#D4AF37` icon.
- **Desktop Operational Sidebar (`1024px+`):** Fixed `260px` full-height rail in `#5C1A1B` → `#3D1518` gradient with `blur(20px)`, `1px solid rgba(255, 255, 255, 0.1)` right border, and `4px 0 24px rgba(0, 0, 0, 0.15)` depth shadow.
- **Institutional Top Bar:** Anchored right of the `10%` spine rail with the circular gold-rimmed official crest (`brasao`), stacked wordmark (`S.F. 25 de Março` in `700` ivory + `Acervo Digital` in Antique Brass), four quiet `400`-weight anchor links hovering to `#CFA73C`, and a right-aligned Brushed Brass pill CTA (`Acessar o Acervo`).

### Signature Component: Folder-to-Parts Parser Workbench & `1868 → 2026` Spine
- **Continuous Vertical Timeline Spine:** Desktop `10%`-wide architectural gutter holding a `2px` brushed-gold centerline (`#E2C162` → `#C49B38`), `1868` / `2026` tabular year markers, `45deg` brass diamond landmarks, and a scroll-driven progress fill (`scaleY` bound to `useScroll`, statically `1` under `prefers-reduced-motion`).
- **Interactive Parser Workbench:** `16px`-radius obsidian container (`#14090A`) with `1px` gold hairline border, segmented tab bar (`#250E11` surface, `10px`-radius `#CFA73C` active spring pill with `stiffness: 420, damping: 34`), monospace folder path header (`13px`), and 3-column mapping rows pairing raw PDF filenames (`12.5px` monospace) via a brass arrow to normalized instrument names (`600` ivory) and concise `11.5px` gold rule notes.

## Do's and Don'ts

### Do:
- **Do** bridge both registers through Deep Claret (`#5C1A1B`), Institutional Burgundy (`#722F37`), and Brass Gold (`#D4AF37` in app chrome, `#CFA73C` on the dark institutional stage).
- **Do** use `Plus Jakarta Sans` across all headings, controls, and prose, pairing `800` weight tight tracking (`-0.028em` to `-0.03em`) for display and chapter headlines with `400` weight body copy capped at `64ch` on long-form leads.
- **Do** apply `font-variant-numeric: tabular-nums` on historical years (`1868`–`2026`), download counters, telemetry figures, and metadata indices.
- **Do** pair `1px` gold hairlines (`rgba(210, 168, 58, 0.14)`–`0.24`) and warm obsidian-to-wine tonal shifts (`#170808` → `#250E11` → `#380B10`) to structure institutional chapters without stacking boxed cards.
- **Do** enforce visible keyboard focus (`2px solid` gold outline with `3px` offset via `:focus-visible`), respect `prefers-reduced-motion: reduce`, and render crisp inline or vector SVGs (`16px`–`24px`) for every icon.
- **Do** anchor visual proof in authentic production assets—the official crest, untinted band photography, monochrome-to-warm-hover historical composer portraits, and live API telemetry—never fabricated testimonials or stock placeholders.

### Don't:
- **Don't** introduce cold startup blues, neon purples, or generic SaaS card-grid templates that break the warm burgundy, obsidian, parchment, and brass world.
- **Don't** place decorative eyebrows or kickers above hero or chapter headlines; let monumental `Plus Jakarta Sans` headings lead directly, anchored spatially by the vertical timeline rail on desktop.
- **Don't** set small body copy or light-mode controls in bright metallic gold (`#D4AF37` / `#CFA73C`) against `#F8F6F2` or `#FFFFFF`; step down to Burnished Gold (`#AA8C2C` / `#8B6914`) for WCAG AA contrast.
- **Don't** flatten translucent burgundy Liquid Glass controls into opaque milky white or sterile cool gray; preserve deep wine translucency (`rgba(54, 29, 34, 0.86)` / burgundy gradients) and specular top rims.
- **Don't** ship raw Unicode text glyphs (`✕`) as interactive icons, sub-10px body/label text, or viewport zoom locks (`user-scalable=no`); treat legacy occurrences as debt to retire rather than system patterns.
