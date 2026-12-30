---
version: alpha
name: GO Matrix
description: Maroon-and-gold design system for GO Matrix, a Cairo software and AI company that builds custom systems for companies, and for its product pages.
colors:
  primary: "#7A1C2B"
  primary-deep: "#4A0F1A"
  on-primary: "#F6EFF1"
  secondary: "#E6B94B"
  secondary-ink: "#8A6215"
  on-secondary: "#2A1A08"
  neutral: "#17141A"
  error: "#B3261E"
  light:
    surface: "#F5F1F2"
    surface-container: "#EDE5E7"
    surface-card: "#FFFFFF"
    on-surface: "#17141A"
    on-surface-muted: "#62555B"
    outline: "#DCCFD3"
    hero: "#7A1C2B"
  dark:
    surface: "#1C1317"
    surface-container: "#241A1F"
    surface-card: "#2C2026"
    on-surface: "#F6EFF1"
    on-surface-muted: "#BBAAB1"
    outline: "#3E2F36"
    hero: "#140D10"
  freighmatrix:
    navy: "#0F172A"
    teal: "#0D9488"
    teal-strong: "#0F766E"
    orange: "#F97316"
  goldmatrix:
    gold: "#B8862A"
typography:
  display:
    fontFamily: Montserrat
    fontSize: 72px
    fontWeight: 900
    lineHeight: 1
    letterSpacing: -0.035em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 52px
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: -0.02em
  title:
    fontFamily: Montserrat
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.01em
  wordmark:
    fontFamily: Montserrat
    fontSize: 18px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: 0.02em
  body-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  label-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.25
  label-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
  headline-ar:
    fontFamily: Cairo
    fontSize: 52px
    fontWeight: 800
    lineHeight: 1.25
  body-ar:
    fontFamily: Cairo
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.8
  sm:
    display:
      fontFamily: Montserrat
      fontSize: 36px
      fontWeight: 900
      lineHeight: 1
      letterSpacing: -0.035em
    headline-lg:
      fontFamily: Montserrat
      fontSize: 30px
      fontWeight: 800
      lineHeight: 1.05
      letterSpacing: -0.02em
rounded:
  sm: 8px
  md: 16px
  lg: 24px
  full: 9999px
spacing:
  base: 16px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px
  section: 120px
  max-width: 1240px
  tap-target: 48px
  phone:
    gutter: 16px
    section: 64px
  desktop:
    gutter: 40px
    section: 120px
motion:
  state-change:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  surface-enter:
    duration: 800ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  layout-flip:
    duration: 750ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  theme-switch:
    duration: 650ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 24px
  button-brand:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 24px
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 24px
  theme-switch:
    backgroundColor: transparent
    textColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    width: 68px
    height: 38px
  module-toggle:
    backgroundColor: "{colors.light.surface-card}"
    textColor: "{colors.light.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 60px
    padding: 14px
  module-toggle-selected:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
  product-tab:
    backgroundColor: "{colors.light.surface-card}"
    textColor: "{colors.light.on-surface}"
    typography: "{typography.title}"
    rounded: "{rounded.lg}"
    height: 84px
    padding: 18px
  card:
    backgroundColor: "{colors.light.surface-card}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.lg}"
    padding: 28px
  ticker:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.title}"
    padding: 14px
  page-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    typography: "{typography.body-md}"
  page-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
    typography: "{typography.body-md}"
  section-alt-light:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.light.on-surface-muted}"
  section-alt-dark:
    backgroundColor: "{colors.dark.surface-container}"
    textColor: "{colors.dark.on-surface-muted}"
  hero-light:
    backgroundColor: "{colors.light.hero}"
    textColor: "{colors.on-primary}"
    typography: "{typography.display}"
  hero-dark:
    backgroundColor: "{colors.dark.hero}"
    textColor: "{colors.on-primary}"
    typography: "{typography.display}"
  contact-band-dark:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.on-primary}"
  card-dark:
    backgroundColor: "{colors.dark.surface-card}"
    textColor: "{colors.dark.on-surface}"
    rounded: "{rounded.lg}"
    padding: 28px
  divider-light:
    backgroundColor: "{colors.light.outline}"
    height: 1px
  divider-dark:
    backgroundColor: "{colors.dark.outline}"
    height: 1px
  step-marker:
    backgroundColor: "{colors.secondary-ink}"
    textColor: "{colors.light.surface-card}"
    typography: "{typography.title}"
    rounded: "{rounded.full}"
    size: 64px
  logo-mark:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.neutral}"
    size: 34px
  share-image:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    width: 1200px
    height: 630px
  board-freighmatrix:
    backgroundColor: "{colors.freighmatrix.navy}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
  button-freighmatrix:
    backgroundColor: "{colors.freighmatrix.teal-strong}"
    textColor: "#FFFFFF"
    rounded: "{rounded.full}"
    height: 48px
  product-tab-freighmatrix:
    backgroundColor: "{colors.light.surface-card}"
    textColor: "{colors.freighmatrix.navy}"
    rounded: "{rounded.lg}"
    height: 84px
  product-accent-freighmatrix:
    backgroundColor: "{colors.freighmatrix.teal}"
    textColor: "{colors.freighmatrix.navy}"
    size: 8px
  form-field:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    height: 48px
    padding: 14px
  form-field-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
    rounded: "{rounded.sm}"
    height: 48px
  product-screen:
    backgroundColor: "{colors.light.surface-card}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.md}"
  video-play:
    backgroundColor: "{colors.freighmatrix.orange}"
    textColor: "{colors.freighmatrix.navy}"
    rounded: "{rounded.full}"
    size: 80px
  button-goldmatrix:
    backgroundColor: "{colors.goldmatrix.gold}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.full}"
    height: 48px
---

# GO Matrix

## Overview

GO Matrix builds whatever system a company needs: ERP, CRM, inventory, HR, dashboards, automations and AI assistants. The look is confident and warm rather than corporate-cold. It takes its colours from the GO Matrix business card, maroon on off-white, and adds gold as the spark of energy and value.

The site should feel alive and hands-on. Visitors don't just read about systems, they assemble one, flip a switch and watch chaos turn into order, and send a signal through the logo. Every interaction proves the message "we build it around how you work".

The signature element is the **Neural G** logo: network nodes tracing a G with a gold centre node. It appears as a live, animated hero piece and as a small mark in the nav and footer, and it inspires the drifting node-network backgrounds.

Audience: owners and managers of small and mid-size companies, mostly in Egypt and the region, who still run on Excel, email and WhatsApp.

## Colors

- **Primary, GO Maroon (#7A1C2B):** the brand. Used for the hero band in light mode, the contact band, selected toggles, brand buttons and focus areas. Primary Deep (#4A0F1A) is used for the contact band in dark mode.
- **Secondary, Signal Gold (#E6B94B):** the accent. Used for the main call to action, the theme-switch thumb, the ticker band, progress bar, travelling signals and the logo's centre node. Never use it for body text on light surfaces. Use Gold Ink (#8A6215) when gold has to be read as text on light backgrounds.
- **Neutral, Ink (#17141A):** text on light surfaces.
- **Surfaces:** a soft rose-tinted off-white (#F5F1F2) in light mode and deep plum-black (#1C1317) in dark mode. Cards sit one step lighter (white or #2C2026).
- **Product palettes:** products keep their own colours inside their own panels only. FreighMatrix uses navy, teal and orange (Teal Strong #0F766E behind white text, navy on orange). GOldMatrix uses a deeper gold (#B8862A). Product colours never replace the GO Matrix maroon and gold in site-wide chrome.

Both themes are required. The theme is chosen by a visible switch in the nav (remembered per visitor), and otherwise follows the system setting.

## Typography

- **Montserrat** for display, headlines, titles and the wordmark. It matches the business card lettering. Headlines are heavy (800 to 900) with tight tracking, and display text animates in word by word.
- **Inter** for body, labels and controls.
- Sentence case everywhere. No all-caps labels or eyebrows above headings.
- Body copy runs 16 to 20px with lines under about 70 characters.
- Headings scale fluidly between the `sm` and top-level sizes with `clamp()`.
- **Arabic pages** use **Cairo** (`headline-ar`, `body-ar`), set right to left. Arabic needs looser line height than Latin, and no negative letter spacing. The brand is written "جو ماتريكس" in Arabic text, with "GO Matrix" kept in Latin in the logo.

## Layout

Full-width colour bands with content centred in a 1240px column. Gutters are 16px on phones and up to 40px on desktop. Sections breathe with 64px to 120px of vertical padding.

The page order is: hero (headline, CTAs, animated logo), ticker of system types, system builder, before/after board, products, how we work (3 steps), contact, footer. Inner pages (About, What we build, FreighMatrix, Arabic) share one layout from `site/site.css`: a maroon header band with the nav, an H1 and a lede; content sections on the page surface, alternating with `surface-container`; a maroon contact band; then the footer. Every page links to the others from the nav and footer, and its title starts with what the page is about followed by "GO Matrix". Inner pages follow the system theme and need no JavaScript, except the booking page, whose form uses a small inline script to write the email.

**Booking pages** (`/book/` and `/ar/book/`) are where every "book a call" button leads. They hold one offer and one goal, with no links to other offers in the page body. When an online calendar is set, a card with the page's gold button ("Pick a time") comes first, then an `h3` that introduces the form as the second way, `lg` apart. The form's own button is outlined, so only one gold button competes for attention.

Grids use `repeat(auto-fill, minmax(min(100%, Npx), 1fr))` so buttons and cards rewrap on any screen. Media keeps fixed aspect ratios: logo 1/1, video 16/9, board 5/3.4 (stacked on phones).

## Elevation & Depth

Depth comes from colour bands and tonal surfaces first. Shadows are rare and soft, used only on the app-window preview, the video and the floating logo (a long, low-opacity drop shadow). Cards use a 1px outline, not a shadow.

## Shapes

Generous rounding signals approachability: pills (`full`) for every button and switch, `md` (16px) for toggles and small tiles, and `lg` (24px) for cards, panels, the board and the video. The logo's round nodes repeat in dots, list bullets and step markers.

## Motion & Micro-interaction

Motion is a selling point here, so it's plentiful but always meaningful:

- **Hero load:** the logo draws its lines, the nodes pop in, then gold signals travel along the edges. The headline rises word by word.
- **Response to the visitor:** the logo tilts towards the mouse, clicking a node fires signals, background nodes push away from the cursor, and primary buttons pull gently towards the pointer (mouse only).
- **State changes:** toggles, tabs and switches use `state-change`. The before/after board animates cards between layouts with `layout-flip`. The theme switch reveals the new theme in a circle from the toggle with `theme-switch`.
- **Scroll:** sections fade and rise once with `surface-enter`. A gold progress bar tracks reading.
- Animate only `transform` and `opacity`. Pause canvas work when it's off screen. Under `prefers-reduced-motion`, turn every animation off.

## Voice & Content Strategy

- **Tone:** confident, plain and practical. Say what the system does for the company. No hype words, no exclamation marks.
- **Lead message:** "Whatever system your company needs, we build it." Custom systems come first, and products are supporting proof.
- **Capitalization:** sentence case for headings, buttons and labels.
- **Company name:** "GO Matrix" in headings and the logo. Also write the one-word form "GoMatrix" at least once on every page (the hero lede and the footer), so search engines connect both spellings. Say where we are in plain words: "software and AI company in Cairo, Egypt".
- **Terminology:** "system" for what we build, "module" for a part of it. Product names are FreighMatrix and GOldMatrix, written exactly like that.
- **Buttons:** a verb phrase that names the outcome, such as "Build your system", "Email my list" or "Try the FreighMatrix demo".
- **Contact:** email only, info@gomatrixco.com. Never show a phone number or the office address.
- **Main action:** "Book a 20-minute call" (Arabic: "احجز مكالمة 20 دقيقة"). It is the gold button in the contact band of every page. Email is the quieter second choice.
- **Samples:** illustrative data is marked once nearby ("Sample tasks for illustration"). Never invent testimonials, client logos or statistics.

## Components

Live implementation: `@site/index.html`.

- **Buttons:** `button-primary` (gold, main action), `button-brand` (maroon, actions on light surfaces), `button-ghost` (outlined, on maroon bands). All are at least 48px tall and go full width on phones.
- **Theme switch:** a pill with a gold sun/moon thumb that slides and spins.
- **Module toggle:** a pressable button with an icon, a label and a check circle. When selected it turns maroon with a gold check.
- **Product tab:** a large button with a drawn SVG product icon, the name in the product's colours and a status pill. Never use pasted PNG icons.
- **Card:** a panel on `surface-card` with a 1px outline.
- **Product screen:** `product-screen` is a real screen of the product in a 1px outlined frame, with a title and one sentence above it. Use sample data only and say so on the page. On phones the frame scrolls sideways so the text stays readable.
- **Form field:** a 48px input on the page surface with a 1px muted outline, a bold label above it and a full gold focus ring. Choices with several answers are pills that turn maroon when picked.
- **Ticker:** a gold band scrolling the system types, separated by maroon dots.
- **Share image:** `share-image` is the 1200×630 picture shown when the site is shared or listed (`site/media/og-image.png`). Maroon background, the dark-theme Neural G logo, one line in Montserrat about custom systems, gold accent, and www.gomatrixco.com. No photos, no phone number.

## Do's and Don'ts

- Do lead with custom systems. FreighMatrix is one example, not the headline.
- Do keep maroon and gold as the only brand colours in site chrome.
- Do support light and dark themes on every page, and check WCAG AA contrast in both.
- Do draw icons as inline SVG.
- Don't put gold text on light surfaces. Use Gold Ink instead.
- Don't show the phone number or the office address.
- Don't use all-caps eyebrows, numbered markers on non-sequences, or emoji icons.
- Don't let any button, grid or media element overflow a 360px-wide screen.
