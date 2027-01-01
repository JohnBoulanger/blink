---
name: Blink
description: Clinics and eye care pros, matched in the blink of an eye.
colors:
  ink: "#1c1d1f"
  ink-pressed: "#000000"
  iris: "#3451d1"
  iris-tint: "#eaefff"
  text-secondary: "#63666b"
  hairline: "#e1e2e4"
  hairline-soft: "#ecedee"
  border-strong: "#b3b5b9"
  surface: "#ffffff"
  surface-subtle: "#f6f6f5"
  surface-muted: "#efefed"
  dot-success: "#2f8f5b"
  dot-ended: "#a5a7ab"
  success: "#1f6b45"
  warning: "#8a5300"
  danger: "#c13515"
typography:
  family: "Schibsted Grotesk Variable, system-ui, sans-serif"
  display: { fontSize: "2.5rem", fontWeight: 600, lineHeight: 1.12, letterSpacing: "-0.025em" }
  page-title: { fontSize: "0.9375rem", fontWeight: 600 }
  body: { fontSize: "0.875rem", fontWeight: 400, lineHeight: 1.5 }
  table: { fontSize: "0.8125rem", fontWeight: 400 }
  small: { fontSize: "0.75rem", fontWeight: 400 }
rounded:
  control: "6px"
  card: "8px"
  bubble: "10px"
---

# Design system: Blink

Blink should read like a tool people use every day. The schedule is the interface: times, roles and rates in rows, with as little around them as possible. If a screen needs decoration to look finished, the content is not right yet.

The tokens live at the top of `frontend/src/index.css`. This file says how to use them.

## Colour

White, ink and two greys do nearly all the work.

- **Ink** is for text and for the one main button on a screen.
- **Iris** is for the logo, the live dot, the 15 minute dots, the map pins and the shift bar under the pointer. It is never a button or a background, apart from the thin strip that says a negotiation is running.
- **Green** is a 7px dot for a good outcome: filled, approved, accepted, and success messages.
- **Amber** is for the last two minutes of a negotiation.
- **Red** is for form errors.

## Type

One typeface, Schibsted Grotesk, at 13 to 14px in the app. Weight and grey carry the hierarchy, not size. Headings are 600 and sentence case. There are no labels in capitals and no small tags above headings.

Rates and counts use tabular figures so columns line up. Times and dates do not, because fixed-width figures leave gaps around the colon.

Optician Sans, the eye chart face, appears in two places: the 404 page and a search with no results. It is hidden from screen readers.

## Layout

**Signed in.** A 208px sidebar, then the page. Every page starts with a 52px bar (`PageHeader`) that holds the title, a count and the main action. Below it, filters, tabs and tables run edge to edge and are divided by hairlines. A record (a shift, a candidate, a profile) is a main column with a 320px rail on the right for facts and the action.

**Public.** A 56px top bar and a centred column. The landing page opens on a full-width map of the city. A panel over its left edge holds the headline, this week's open shifts and the sample accounts. Below the map are a negotiation you can finish and the clinics.

**Phones.** At 768px and below the sidebar becomes a drawer, tables stack into label and value rows, the rail moves under the main column, and controls grow to 44px.

Lists and sections are not cards. A border goes around something only when it is a field, a menu, a map or a photo.

## Components

- **Buttons.** 32px high, 6px corners. One ink button per screen, white with a hairline for the rest. In a pair, the main one comes first. Actions in a table row are underlined text (`.text-link`).
- **Shift board** (`ShiftBoard`). Open shifts grouped by day. Each row draws its hours as a bar on an 8am to 8pm track, so an early start or a short day is visible without reading.
- **Status** (`StatusBadge`). The marks differ in shape as well as colour: a pulsing Iris dot for live, a green dot for a good outcome, a hollow ring for waiting, a short dash for ended. In an admin table the normal state has no mark, so the exceptions stand out.
- **Select** (`Select`). One listbox for forms and filters, with full keyboard support.
- **Countdown** (`CountdownTimer`). Fifteen dots, one per minute, and a sentence with the time left. No ticking numbers.
- **Map** (`ClinicMap`). The one place with a lot of colour, in the spirit of Apple Maps: cream land, bright water, green parks, grey roads, and neighbourhood names. The style is ours (`engines/basemap.ts`) and the Mapbox version uses the same palette. Pins are round and Iris with a white ring. A number counts the shifts there, glasses mark a clinic, and white tags show a single rate. A pin grows when its row is pointed at.
- **Clinic photos** (`ClinicPhoto`). Small thumbnails in lists and one on the clinic page. They are illustrative and credited in the README.
- **Empty states.** Left aligned. One line that says what is missing and one that says what to do.

## Motion

The logo blinks when you point at it, and once when a negotiation is confirmed. The live dot pulses. Nothing else moves on its own, and all of it stops when reduced motion is on.

## Words

Say what a thing does, in the words a clinic would use: "Post a shift", "Invite", "Negotiate". Buttons keep the same verb all the way through. No slogans inside the app and no claims the demo cannot back up.

## Leave out

- Gradient or tinted heroes, icon cards, line illustrations
- Pills, badges with filled backgrounds, cards inside cards
- A second accent colour
- Shadows on anything that is part of the page (only menus, map pins and the panel over the map have one)
- Pages that animate in
