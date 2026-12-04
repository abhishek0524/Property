---
name: "Keystone"
description: "Warm architectural real estate design system for buying, selling, and renting properties across web and mobile."
---

## Overview

Keystone is an architectural, high-trust property marketplace built for consumers searching for homes, owners listing properties, and real estate agents managing active portfolios. The aesthetic blends **Modern Minimalism** with **Warm Editorial** restraint: generous alabaster whitespace, crisp photography-first property cards, and grounded deep-pine and terracotta accents that evoke stability, shelter, and financial clarity.

## Colors

The palette pairs a deep **Architectural Pine** primary for trust and primary actions with a warm **Terracotta Clay** secondary for featured listings, rent/sale badges, and saved favorites, resting on warm **Alabaster Stone** surfaces.

- **Primary:** Deep pine green for primary CTAs, active navigation states, and brand anchors.
- **Secondary:** Warm terracotta clay for property status highlights, map pins, and saved-home indicators.
- **Surfaces:** Layered warm stone neutrals (`surface`, `surface-container-low`, `surface-container`) that separate cards and filter bars without heavy drop shadows.
- **Status:** Accessible forest-emerald (`success`), amber (`warning`), and crimson (`error`) reserved strictly for verification badges, price drops, and form validation.

```yaml
colors:
  success: "#1B6E4A"
  on-success: "#FFFFFF"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  light:
    primary: "#00362A"
    on-primary: "#FFFFFF"
    primary-container: "#1E4D40"
    on-primary-container: "#C9FBE9"
    secondary: "#994626"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBCF"
    on-secondary-container: "#5C1A00"
    tertiary: "#4B231C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDAD4"
    on-tertiary-container: "#4D251E"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FEF8F2"
    on-background: "#1D1B18"
    surface: "#FEF8F2"
    surface-dim: "#DED9D3"
    surface-bright: "#FEF8F2"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8F3EC"
    surface-container: "#F2EDE7"
    surface-container-high: "#EDE7E1"
    surface-container-highest: "#E7E2DB"
    on-surface: "#1D1B18"
    surface-variant: "#DCE4DF"
    on-surface-variant: "#404945"
    outline: "#717975"
    outline-variant: "#C0C8C4"
    inverse-surface: "#32302C"
    inverse-on-surface: "#F5F0E9"
    inverse-primary: "#A0D1BF"
  dark:
    primary: "#A0D1BF"
    on-primary: "#02382C"
    primary-container: "#1E4D40"
    on-primary-container: "#C9FBE9"
    secondary: "#FFB59B"
    on-secondary: "#5C1A00"
    secondary-container: "#7E3113"
    on-secondary-container: "#FFDBCF"
    tertiary: "#F8B7AB"
    on-tertiary: "#4D251E"
    tertiary-container: "#663931"
    on-tertiary-container: "#FFDAD4"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#151310"
    on-background: "#E7E2DB"
    surface: "#151310"
    surface-dim: "#151310"
    surface-bright: "#3B3935"
    surface-container-lowest: "#0F0E0B"
    surface-container-low: "#1D1B18"
    surface-container: "#211F1C"
    surface-container-high: "#2C2A26"
    surface-container-highest: "#373530"
    on-surface: "#E7E2DB"
    surface-variant: "#404945"
    on-surface-variant: "#C0C8C4"
    outline: "#8A938E"
    outline-variant: "#404945"
    inverse-surface: "#E7E2DB"
    inverse-on-surface: "#32302C"
    inverse-primary: "#396759"
```

## Typography

Keystone uses **Instrument Sans** for crisp architectural headlines and navigation, **Alata** for approachable, legible property descriptions and metadata, and **Source Code Pro** with `tabular-nums` for prices, square footage, and financial metrics.

```yaml
typography:
  display-lg:
    fontFamily: "Instrument Sans"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Instrument Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Instrument Sans"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Instrument Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Instrument Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Alata"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Alata"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Alata"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Fluid Grid** on mobile (`390px` viewport, `16px` horizontal padding, single-column card stack) and a **12-column Fixed-Max-Width Grid** (`max-w-7xl`, `24px` gutters) on desktop (`1280px+`), where discovery views pair a scrollable listing grid with a sticky interactive map panel or filter rail. All spacing adheres to a `4px`/`8px` rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Keystone relies on **Tonal Layers** and **Low-Contrast Outlines** rather than heavy drop shadows. Primary page backgrounds sit on `light-surface`, elevated cards rest on `light-surface-container-lowest` (`#FFFFFF`) with a subtle `1px` `light-outline-variant` hairline border, and filter bars or search wells use `light-surface-container-low`. Interactive hover states lift slightly with a soft, warm ambient shadow.

## Shapes

Corners are architectural yet welcoming: property cards and image frames use `16px` (`rounded-lg`), interactive buttons and search inputs use `12px` (`rounded-md`), and filter pills, status badges, and role switchers use `full` (`9999px`) pill geometry.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and grounded. Button presses, filter chip toggles, and favorite-heart taps respond within `120ms`, while drawers, filter sheets, and modals enter smoothly over `240ms` with a decelerating curve. Nothing bounces or loops.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, trustworthy, and grounded — no hype or real-estate clichés ("dream home", "stunning", "nestled"). Describe architecture, natural light, transit access, and verified terms plainly.
- **Capitalisation:** Sentence case for headings, labels, and buttons; title case for neighborhood and property names.
- **Terminology:** Use **Buy**, **Rent**, **Sell**, and **List for Rent** consistently for the four core transaction modes, and **Verified Agent** / **Direct Owner** for lister badges.
- **Button and action labels:** Action-oriented verbs (`Schedule Tour`, `Save Home`, `Post Listing`, `Apply Now`).
- **Numbers, dates, and units:** Currency formatted with commas (`$845,000` for purchase, `$3,250/mo` for rent), area in `sq ft` (`2,140 sq ft`), and bed/bath counts abbreviated consistently (`3 bd · 2.5 ba`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
