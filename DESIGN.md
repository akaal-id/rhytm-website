---
name: Rhytm
description: Studio arsitektur sebagai partitur; lima garis paranada, takt bernomor, satu playhead kobalt.
colors:
  cobalt: "#1e3cff"
  ground: "#f2f3f1"
  ink: "#0c0d0e"
  mute: "#5b5f62"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 8.4vw, 6rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.55
    letterSpacing: "0.14em"
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  staff-gap: "clamp(18px, 2.6vw, 34px)"
  control-md: "48px"
  control-lg: "56px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "0 28px"
    height: "{spacing.control-md}"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
  button-outline-on-photo:
    backgroundColor: "transparent"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "0 28px"
    height: "{spacing.control-md}"
  button-on-cobalt:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 36px"
    height: "{spacing.control-lg}"
  chip-choice-selected:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
---

# Design System: Rhytm

## Overview

**Creative North Star: "Partitur"**

The site is a score. A five-line staff rules the page, projects are numbered takt (measures), and a single cobalt playhead is the only moving mark. The ground is a cool white, the ink is near-black, and cobalt appears only where something is being played or asked for. The interface is built to disappear so the photographs speak, and the staff, the takt numbers and the playhead are the whole of its ornament.

Density is low and rhythm is measured: one idea per takt, hard asymmetry (photo left then right, 4:5 paired with 16:9), and a fixed-column project index in the manner of a split-flap board. Everything is hard-cornered. Depth comes from photography, hairline rules and tonal ground, never from shadow.

**Key Characteristics:**
- Five hairline staff lines carry page and hero titles; the title rests on the middle line.
- Titles in Archivo expanded caps; text in Schibsted Grotesk; numerals tabular.
- One accent, cobalt, for the playhead, primary action, active state and hover.
- Zero radius everywhere; photos only in 4:5 and 16:9.
- Motion is a single grammar: staff lines draw left to right, titles rise, the playhead sweeps once and then follows pointer or scroll.

## Colors

A restrained cool-neutral palette with one saturated cobalt. Tailwind tokens: `ground`, `ink`, `mute`, `cobalt`.

### Primary
- **Playhead Cobalt** (`{colors.cobalt}`): the 2px playhead, primary buttons, the CTA band background, active filter and nav underline, takt number on feature rows, hover color for links and index rows, text selection, and keyboard focus ring.

### Neutral
- **Cool Paper** (`{colors.ground}`): page background.
- **Score Ink** (`{colors.ink}`): text, strong rules (project index top rule, field underlines, caption rules), photo placeholders at 10%, full-bleed hero and lightbox ground.
- **Pencil Grey** (`{colors.mute}`): secondary text, metadata, inactive takt numbers.
- **Staff Rule** (ink at 14%, `--rule`): the five staff lines on light ground, and hairline separators (ink at 15%). Over photos the staff is white at 62%.

### Named Rules
**The One Playhead Rule.** Cobalt marks the point of attention or the primary action; it is never a decorative wash on text blocks. The one deliberate exception is the closing CTA band, which is a full cobalt field with a white button.

**The White-On-Image Rule.** On photos and on cobalt, text, staff lines and focus rings turn white; the cobalt focus ring is used on paper only.

## Typography

**Display Font:** Archivo (variable width axis), stretched to 118%, weight 600, uppercase.
**Body Font:** Schibsted Grotesk.

**Character:** Wide, loud caps for titles against a quiet humanist grotesk for reading. Tabular figures make takt numbers, years and areas line up like a timetable.

### Hierarchy
- **Display** (600, `min(staff-gap x 2.85, 8.4vw)`, 1): page and hero titles, sitting on the staff. Uppercase, expanded, no wrapping.
- **Headline** (600, 2.25rem to 3rem+, 1): feature titles, CTA heading (up to 3.75rem), footer wordmark (3rem to 3.75rem), empty and sent states (1.875rem to 2.25rem).
- **Title** (600, 1.125rem to 1.25rem, 1): project index rows, gallery captions, wordmark in header.
- **Body** (400, 1.0625rem, 1.55): running text; keep paragraphs near `max-w-sm` to `max-w-md` in side columns.
- **Label** (500, 0.75rem, 0.14em tracking, uppercase): nav links, field labels, filter tabs, metadata keys, counters.

### Named Rules
**The Tabular Takt Rule.** Any number that belongs to the score (takt number "T.01", year, area, counters) is set with tabular figures (`tnum`).

**The Expanded Caps Rule.** Only Archivo expanded caps carry headings; headings never use the body face, and body never uses caps except the Label role.

## Layout

A fluid page with one horizontal gutter, `clamp(1.25rem, 4vw, 3.5rem)`, on every section. Content uses a 12-column grid from `md` up: feature rows split 8/4 and alternate sides, the gallery pairs 5/7 columns with the 4:5 photo and the 16:9 photo bottom-aligned, the CTA band splits 8/4, the footer 5/3/4. The project index is a fixed-column grid (number, title, category, location, year, area, arrow) collapsing to number, title and a single metadata line on mobile. The category grid offsets every even card by 7rem on desktop for stagger.

The unit of rhythm is the staff gap, `clamp(18px, 2.6vw, 34px)`; the staff is four gaps tall plus the 1px line. Section spacing is generous (CTA band 5rem to 7rem vertical; gallery gaps 4rem). Hero is full viewport (`100svh`, min 36rem) with content pinned bottom. Mobile-first; interactive controls are at least 44px tall (buttons 48 to 56px).

## Elevation & Depth

Flat. There are no shadows. Depth is a single overlay gradient on the hero photograph for legibility, hairline rules, and the tonal switch from paper to ink to cobalt fields. The fixed playhead is the only element floating above content.

### Named Rules
**The No-Shadow Rule.** Surfaces are flat at rest and on hover. State is shown by color swap, underline, translation, or photo scale, not elevation.

## Shapes

Hard corners: radius is 0 on buttons, chips, fields, photos and the lightbox. Form language is rectangle, hairline and line. Photos are 16:9 or 4:5 only. Fields are underline-only (1px ink bottom border, no box). Selection state is a fill swap, not a rounded pill.

## Components

### Buttons
- **Shape:** rectangle, 0 radius, minimum height 48px (hero) or 56px (CTA, form), 28 to 36px side padding, 14px medium text with slight tracking.
- **Primary:** cobalt fill, white text. Hover on photo: white fill with cobalt text; on paper (form submit): ink fill.
- **On cobalt:** white fill, ink text; hover inverts to ink fill, white text.
- **Outline on photo:** 1px white-70% border, white text; hover fills white with ink text.
- **Dark secondary:** ink fill, white text, hover cobalt (empty-state action).
- **Transitions:** color only (`transition-colors`).

### Chips (project type)
Hard-edged boxes with a 1px ink border, 44px tall. Selected state is ink fill with white text. Keyboard focus draws a 2px cobalt outline.

### Cards / Containers
There are no cards. Projects are a photo (4:5 in the category grid, 16:9 in features) over a hairline ink rule with a takt row: number in mute, title in Archivo caps, year, then category and location line. Hover scales the photo 1.02 to 1.03 over 1.2s (ease-out-expo) and turns the takt number cobalt.

### Inputs / Fields
- **Style:** transparent, underline only (1px ink), 18px text, label above in Label style.
- **Focus:** underline turns cobalt, no ring.
- **Error:** underline and message in a red-brown; message below at 14px with `aria-describedby`.

### Navigation
Header is one line, 64px tall: wordmark left in Archivo caps, three Label-style links right with a 2px underline for the current page (white on photo, cobalt on paper); transparent and absolute over the hero on the home page, sticky with a hairline and paper ground elsewhere. On mobile a Label "Menu" button opens a full-screen ink overlay with large Archivo link rows separated by white hairlines and a `T.0n` counter. Category filter is Label-style tabs with a 2px cobalt underline and cobalt text when active.

### Signature: Staff and Playhead
The **Staff** is five 1px lines spaced by the staff gap that draw left to right (1.2s, staggered 70ms); the title is absolutely positioned to rest on the middle line. The **Playhead** is a fixed 2px full-height cobalt line that sweeps across once on load (1.5s), then follows the mouse, or scroll progress on touch. It is hidden entirely under `prefers-reduced-motion`.

### Signature: Project Index
Fixed-column ruled list: 1px ink top rule, 15% ink row rules, tabular figures, title nudges 0.5rem right and the takt number turns cobalt on hover.

## Do's and Don'ts

### Do:
- **Do** let Archivo expanded caps, a staff and a takt number carry hierarchy before adding any other device.
- **Do** keep cobalt to the playhead, primary action, active state, and hover; flip to white on photo and cobalt fields.
- **Do** set takt numbers, years, areas and counters with tabular figures.
- **Do** keep every corner at 0 radius and every photo 16:9 or 4:5.
- **Do** honor `prefers-reduced-motion` by disabling staff draw, rise, settle and the playhead.
- **Do** keep focus visible: 2px cobalt outline with 3px offset on paper, white on photo and cobalt.

### Don't:
- **Don't** use shadows, rounded corners, or card boxes.
- **Don't** add a second accent color or a decorative cobalt wash.
- **Don't** introduce a second moving mark; the playhead is the only one.
- **Don't** use the white card grid with a centered logo (the thesis refuses it).
- **Don't** set headings in the body face or letter-spaced body text in caps beyond the Label role.

## Not canonized (build defects and drift)
- The project index row uses a typed `→` glyph as an arrow icon; this is a glyph icon and is not a system device.
- The takt line above feature titles (`T.01 · Kategori`, cobalt Label) works as a small kicker over a heading; it carries real index data but its above-heading position is not a pattern to repeat for other headings.
- The form error red (`#b3261e`) is hard-coded outside the theme and not a palette token.
- The staff rule is ink at 14% where the contract states about 12%; the build value is the one recorded.
- Hero and gallery imagery use temporary Unsplash stock URLs from `src/lib/mock-data.ts`; no shipping local rasters exist, so no provenance is recorded here.
