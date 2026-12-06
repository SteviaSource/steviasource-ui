/* Generated from the FigCraft builder (ds_tokens.py, ds_pages.py); the values match src/styles/tokens.css. */
export const base = [
  {
    "name": "ink",
    "hex": "#0A0A0A",
    "use": "Text, grid lines, black cells",
    "css": "--color-ink"
  },
  {
    "name": "body",
    "hex": "#1F1F1F",
    "use": "Running text (Fira Sans)",
    "css": "--color-body"
  },
  {
    "name": "grey-700",
    "hex": "#474747",
    "use": "Secondary text",
    "css": "--color-grey-700"
  },
  {
    "name": "grey-500",
    "hex": "#686868",
    "use": "Labels, dates, markers on paper",
    "css": "--color-grey-500"
  },
  {
    "name": "grey-300",
    "hex": "#A3A3A3",
    "use": "Labels and markers on ink",
    "css": "--color-grey-300"
  },
  {
    "name": "grey-200",
    "hex": "#D4D4D4",
    "use": "Disabled outlines, hairlines on paper",
    "css": "--color-grey-200"
  },
  {
    "name": "grey-100",
    "hex": "#F2F2F2",
    "use": "Hover wash on paper",
    "css": "--color-grey-100"
  },
  {
    "name": "line-on-ink",
    "hex": "#4A4A4A",
    "use": "Dividers and outlines on ink",
    "css": "--color-line-on-ink"
  },
  {
    "name": "paper",
    "hex": "#FFFFFF",
    "use": "Page and cell background, text on ink",
    "css": "--color-paper"
  }
] as const

export const state = [
  {
    "name": "state/hover",
    "css": "--color-state-hover",
    "alias": "grey-100",
    "use": "Hover wash: cells, filter tags"
  },
  {
    "name": "state/hover-on-ink",
    "css": "--color-state-hover-on-ink",
    "alias": "body",
    "use": "Hover wash on ink cells"
  },
  {
    "name": "state/focus",
    "css": "--color-state-focus",
    "alias": "ink",
    "use": "Focus ring on paper"
  },
  {
    "name": "state/focus-on-ink",
    "css": "--color-state-focus-on-ink",
    "alias": "paper",
    "use": "Focus ring on ink"
  },
  {
    "name": "state/disabled",
    "css": "--color-state-disabled",
    "alias": "grey-200",
    "use": "Disabled outline on paper"
  },
  {
    "name": "state/disabled-text",
    "css": "--color-state-disabled-text",
    "alias": "grey-500",
    "use": "Disabled label on paper"
  },
  {
    "name": "state/disabled-on-ink",
    "css": "--color-state-disabled-on-ink",
    "alias": "line-on-ink",
    "use": "Disabled outline on ink"
  },
  {
    "name": "state/disabled-text-on-ink",
    "css": "--color-state-disabled-text-on-ink",
    "alias": "grey-300",
    "use": "Disabled label on ink"
  }
] as const

export const layout = [
  {
    "name": "size/line",
    "desktop": 2,
    "mobile": 1.5,
    "css": "--size-line",
    "use": "Grid line: sheet gap and padding, button outline"
  },
  {
    "name": "size/container",
    "desktop": 1310,
    "mobile": 358,
    "css": "--size-container",
    "use": "Content width (max)"
  },
  {
    "name": "size/column",
    "desktop": 434,
    "mobile": 355,
    "css": "--size-column",
    "use": "One grid column (desktop a third)"
  },
  {
    "name": "size/media",
    "desktop": 260,
    "mobile": 220,
    "css": "--size-media",
    "use": "Project card media height"
  },
  {
    "name": "size/tile",
    "desktop": 64,
    "mobile": 56,
    "css": "--size-tile",
    "use": "Skill tile (square) · new in V2"
  },
  {
    "name": "radius/phone",
    "desktop": 22,
    "mobile": 19,
    "css": "--radius-phone",
    "use": "Phone screenshots in media and screen strips · new in V2"
  },
  {
    "name": "space/gutter",
    "desktop": 65,
    "mobile": 16,
    "css": "--space-gutter",
    "use": "Page side padding"
  },
  {
    "name": "space/section",
    "desktop": 144,
    "mobile": 80,
    "css": "--space-section",
    "use": "Space between sections"
  },
  {
    "name": "space/head",
    "desktop": 28,
    "mobile": 20,
    "css": "--space-head",
    "use": "Section header to its sheet"
  },
  {
    "name": "space/cell",
    "desktop": 32,
    "mobile": 20,
    "css": "--space-cell",
    "use": "Cell padding"
  },
  {
    "name": "space/cell-lg",
    "desktop": 40,
    "mobile": 20,
    "css": "--space-cell-lg",
    "use": "Hero and contact cell padding"
  }
] as const

export const space = [
  4,
  8,
  12,
  16,
  20,
  24,
  32,
  40,
  48,
  64
] as const

export const shape = [
  {
    "name": "radius/none",
    "value": 0,
    "css": "--radius-none",
    "use": "Cells, sheets, buttons: square"
  },
  {
    "name": "radius/tile",
    "value": 6,
    "css": "--radius-tile",
    "use": "Skill tiles"
  },
  {
    "name": "radius/pill",
    "value": 999,
    "css": "--radius-pill",
    "use": "Tags"
  },
  {
    "name": "border/hairline",
    "value": 1,
    "css": "--border-hairline",
    "use": "Dividers inside cells"
  },
  {
    "name": "border/tag",
    "value": 1.5,
    "css": "--border-tag",
    "use": "Tag outline"
  },
  {
    "name": "border/focus",
    "value": 2,
    "css": "--border-focus",
    "use": "Focus ring width"
  },
  {
    "name": "border/focus-offset",
    "value": 2,
    "css": "--border-focus-offset",
    "use": "Gap between element and focus ring"
  }
] as const

export const text = [
  {
    "name": "Display/Name",
    "cls": "text-display-name",
    "spec": "Hack Bold · 136/136 · fluid from 768 · M 76/76 · caps",
    "sample": "Henrik",
    "use": "HENRIK HOPPE in the hero"
  },
  {
    "name": "Display/Title",
    "cls": "text-display-title",
    "spec": "Hack Bold · 48/52 · fluid from 768 · M 26/30 · caps",
    "sample": "Application",
    "use": "APPLICATION DEVELOPER"
  },
  {
    "name": "Display/Section",
    "cls": "text-display-section",
    "spec": "Hack Bold · 48/52 · fluid from 768 · M 36/40 · caps",
    "sample": "Projects",
    "use": "Section titles"
  },
  {
    "name": "Display/Footer",
    "cls": "text-display-footer",
    "spec": "Hack Bold · 64/68 · fluid from 768 · M 44/46 · caps",
    "sample": "More",
    "use": "MORE / GITHUB.COM/STEVIASOURCE"
  },
  {
    "name": "Heading/H3",
    "cls": "text-heading-h3",
    "spec": "Hack Bold · 28/34 · M 22/28 · caps",
    "sample": "Todoz",
    "use": "Card titles, HELLO,"
  },
  {
    "name": "Heading/Cell",
    "cls": "text-heading-cell",
    "spec": "Hack Bold · 14/18 · 8% · caps",
    "sample": "Skills & tools",
    "use": "Cell headings: CONTACT, SKILLS & TOOLS"
  },
  {
    "name": "Mono/Index",
    "cls": "text-mono-index",
    "spec": "Hack Regular · 28/34 · M 22/28",
    "sample": "( 01 )",
    "use": "Section index ( 01 )"
  },
  {
    "name": "Label/Caps",
    "cls": "text-label-caps",
    "spec": "Hack Regular · 12/16 · 6% · caps",
    "sample": "LinkedIn",
    "use": "Labels: MAIL, FRONTEND"
  },
  {
    "name": "Mono/Value",
    "cls": "text-mono-value",
    "spec": "Hack Regular · 15/24",
    "sample": "hello@steviasource.dev",
    "use": "Contact values, // skill lines, interests"
  },
  {
    "name": "Mono/Date",
    "cls": "text-mono-date",
    "spec": "Hack Regular · 13/20",
    "sample": "Feb 2026 — Present",
    "use": "Dates, indices, meta"
  },
  {
    "name": "Mono/Skill",
    "cls": "text-mono-skill",
    "spec": "Hack Regular · 15/24 · M 13/20",
    "sample": "// Vue.js · TypeScript · JavaScript",
    "use": "// skill lines on ink"
  },
  {
    "name": "Body/L",
    "cls": "text-body-l",
    "spec": "Fira Sans Regular · 20/31 · M 17/26",
    "sample": "I build web apps end to end.",
    "use": "Intro and about text"
  },
  {
    "name": "Body/M",
    "cls": "text-body-m",
    "spec": "Fira Sans Regular · 17/26 · M 16/25",
    "sample": "Flutter app for to-do and shopping lists.",
    "use": "Card text, bullets"
  },
  {
    "name": "Body/S",
    "cls": "text-body-s",
    "spec": "Fira Sans Regular · 15/23",
    "sample": "Apprenticeship · Dynadev · final grade 84/100",
    "use": "Small print, details"
  },
  {
    "name": "Body/Strong",
    "cls": "text-body-strong",
    "spec": "Fira Sans SemiBold · 20/28 · M 18/26",
    "sample": "Application Developer",
    "use": "Roles, list titles"
  },
  {
    "name": "UI/Button",
    "cls": "text-ui-button",
    "spec": "Hack Bold · 14/16 · 6% · caps",
    "sample": "Download CV ↓",
    "use": "Button L label"
  },
  {
    "name": "UI/Button S",
    "cls": "text-ui-button-s",
    "spec": "Hack Bold · 12/14 · 6% · caps",
    "sample": "English ↓",
    "use": "Button S label"
  },
  {
    "name": "UI/Tag",
    "cls": "text-ui-tag",
    "spec": "Hack Bold · 12/14 · 4% · caps",
    "sample": "Flutter",
    "use": "Tags and pills"
  },
  {
    "name": "UI/Nav",
    "cls": "text-ui-nav",
    "spec": "Hack Regular · 13/16 · 8% · caps",
    "sample": "01 Projects",
    "use": "Navigation, meta lines"
  },
  {
    "name": "UI/Link",
    "cls": "text-ui-link",
    "spec": "Hack Bold · 13/16 · 6% · caps",
    "sample": "Case study ( + )",
    "use": "Text links"
  },
  {
    "name": "UI/Tile",
    "cls": "text-ui-tile",
    "spec": "Hack Bold · 18/20",
    "sample": "Vue",
    "use": "Skill tiles"
  }
] as const

