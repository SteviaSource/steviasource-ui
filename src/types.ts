/** Paper = on light cells and the page; ink = on ink cells. */
export type Tone = 'paper' | 'ink'

export type ButtonVariant = 'primary' | 'secondary' | 'text'
export type ButtonSize = 'l' | 's'
/** → on the page, ↗ external, ↓ download. */
export type ButtonIcon = '↗' | '↓' | '→'

export type BadgeVariant = 'outline' | 'inverse'

/** ( + ) details, ( ↗ ) external, ( ↓ ) download, ( → ) next, ( ○ ) not available yet. */
export type LinkSymbol = '+' | '↗' | '↓' | '→' | '○'

export type CellPad = 'md' | 'lg' | 'none'

/** Inline: label column (96 px) and value on one row. Stacked: label above the value. */
export type RowLayout = 'inline' | 'stacked'

/** Experience entry: `auto` = row on desktop and stacked below 768 px; `row` / `stacked` force one. */
export type EntryLayout = 'auto' | 'row' | 'stacked'

/** Nav: `auto` = desktop bar, mobile below 1024 px of its own width; `desktop` / `mobile` force one. */
export type NavLayout = 'auto' | 'desktop' | 'mobile'

/**
 * A numbered link of the top bar. `num` defaults to the position ("01", "02", …).
 * `href` is a plain link; `to` a location in the app, routed with vue-router (a plain href without it). One of them.
 */
export interface NavLink {
  label: string
  href?: string
  to?: string
  num?: string
}

/** A language of the EN / DE switch. Without `href` (and not current) it is shown as not available yet. */
export interface NavLanguage {
  /** Short code shown in the switch, e.g. "EN". */
  code: string
  /** Full name for screen readers and the tooltip, e.g. "English". */
  label: string
  href?: string | null
  /** Location in the app, routed with vue-router; wins over `href`. */
  to?: string | null
}

/** `href` is a plain link; `to` a location in the app, routed with vue-router. One of them. */
export interface FooterLink {
  label: string
  href?: string
  to?: string
}

/** One line of a StvTerminal: optional prompt ("$ "), the text, muted output, a block cursor. */
export interface TerminalLine {
  text: string
  prompt?: string
  muted?: boolean
  cursor?: boolean
}

/** One phone screenshot of a StvCarousel. */
export interface CarouselScreen {
  src: string
  alt: string
  caption: string
}

/** StvSTLViewer: solid shaded or wireframe over a dark solid. */
export type StvSTLMode = 'solid' | 'wire'

/** StvSTLViewer: `full` = stage with toolbar and caption row; `compact` = media of a StvSTLCard, toolbar = Fullscreen only. */
export type StvSTLVariant = 'full' | 'compact'

/** What StvSTLViewer read from the file (emitted with `load`). */
export interface StvSTLStats {
  triangles: number
  /** Bounding box in the file's units (mm): x, y, z with z up, as in the slicer. */
  size: [number, number, number]
  format: 'binary' | 'ascii'
  /** File size in bytes. */
  bytes: number
}

/**
 * Every built-in string of StvSTLViewer (and StvSTLCard), with English defaults in `stvSTLViewerLabels`.
 * Pass a partial object to translate; `{file}` and `{size}` are replaced.
 */
export interface StvSTLViewerLabels {
  /** aria-label of the stage (role="img"); `{size}` is the bounding box once loaded. */
  stage: string
  stageWithSize: string
  /** Screen-reader help of the stage. */
  stageHelp: string
  controls: string
  loading: string
  errorTitle: string
  errorText: string
  webglText: string
  retry: string
  download: string
  reset: string
  autoRotate: string
  solid: string
  wire: string
  wireframe: string
  fullscreen: string
  exitFullscreen: string
  file: string
  size: string
  mesh: string
  boundingBox: string
  triangles: string
  binary: string
  ascii: string
  notLoaded: string
  /** Pointer hint: ( DRAG ) ORBIT ( SCROLL ) ZOOM ( RIGHT-DRAG ) PAN. */
  drag: string
  orbit: string
  scroll: string
  zoom: string
  rightDrag: string
  pan: string
  /** Touch hint: ( SWIPE ) ROTATE ( PINCH ) ZOOM. */
  swipe: string
  rotate: string
  pinch: string
  /** Keyboard legend on focus: ( ← → ↑ ↓ ) ORBIT ( + − ) ZOOM ( 0 ) RESET. */
  resetShort: string
  /** Readout while interacting: ORBIT AZ −18° EL 36° ZOOM 1.2×. */
  azimuth: string
  elevation: string
}

/** StvSTLCard strings on top of the viewer's. */
export interface StvSTLCardLabels extends StvSTLViewerLabels {
  badge: string
  openViewer: string
  downloadShort: string
  /** Last sentence of the generated description. */
  cardHint: string
}

/** StvPrintViewer: the two sides of a printed piece. */
export type StvPrintSide = 'front' | 'back'

/** One cell of StvPrintViewer's caption row. */
export interface StvPrintFact {
  label: string
  value: string
}

/** One printed, two-sided piece of a StvPrintViewer. */
export interface StvPrintItem {
  /** Tab, caption and text alternative ("Voucher"). */
  name: string
  /** Image URL of each side, both in the piece's proportions and upright. */
  front: string
  back: string
  /** Format in mm; all pieces are shown to the same scale. */
  width: number
  height: number
  /** What each side shows, for screen readers; defaults to "Voucher, front" and "Voucher, back". */
  frontAlt?: string
  backAlt?: string
  /** Replaces the caption row while this piece is active; default: piece, format and sides. */
  facts?: StvPrintFact[]
}

/** Every built-in string of StvPrintViewer, with English defaults in `stvPrintViewerLabels`. Pass a partial object to translate. */
export interface StvPrintViewerLabels {
  /** Accessible name of the stage; `{names}` lists the pieces. */
  stage: string
  /** Screen-reader help of the stage; the second sentence only with more than one piece. */
  stageHelp: string
  stageHelpPieces: string
  /** Text alternatives of an item without its own; `{name}` is replaced. */
  frontAlt: string
  backAlt: string
  controls: string
  /** Name of the group of tabs, and its tooltip. */
  pieces: string
  choosePiece: string
  reset: string
  autoRotate: string
  front: string
  back: string
  turnOver: string
  fullscreen: string
  exitFullscreen: string
  /** Caption row. */
  piece: string
  format: string
  sides: string
  frontAndBack: string
  /** Hint: ( DRAG ) TURN ( CLICK ) TURN OVER, on touch ( SWIPE ) TURN. */
  drag: string
  turn: string
  click: string
  swipe: string
  /** Keyboard legend on focus: ( ← → ↑ ↓ ) TURN ( ENTER ) TURN OVER ( 1 2 ) PIECE ( 0 ) RESET. */
  enterKey: string
  resetShort: string
}

/** StvStatus / StvProcessStep: a part that works now, or one still to come. */
export type StvStatusValue = 'running' | 'planned'

/** One image of a StvMediaBand. */
export interface StvMediaBandImage {
  src: string
  srcset?: string
  sizes?: string
  alt: string
  caption: string
  /** Intrinsic size; in the `pages` layout the column widths follow width / height. */
  width: number
  height: number
  /** `pages` layout: a printed page (left column below 1100 px) or a phone page (right column). */
  kind?: 'page' | 'phone'
}
