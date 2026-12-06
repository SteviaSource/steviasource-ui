import type { StvSTLCardLabels, StvSTLViewerLabels } from '../types'

/** English defaults of every StvSTLViewer string; translate by passing a partial `labels` object. */
export const stvSTLViewerLabels: StvSTLViewerLabels = {
  stage: '3D model of {file}',
  stageWithSize: '3D model of {file}, {size}',
  stageHelp: 'Arrow keys turn the model, plus and minus zoom, 0 or R resets the view, A turns auto-rotate on or off, W switches to wireframe, F opens fullscreen.',
  controls: 'Viewer controls',
  loading: 'Loading model',
  errorTitle: "Couldn't load the model",
  errorText: "{file} can't be read. It may be damaged or not an STL file.",
  webglText: "{file} can't be shown here: this browser has 3D graphics (WebGL) turned off.",
  retry: 'Try again',
  download: 'Download file',
  reset: 'Reset view',
  autoRotate: 'Auto-rotate',
  solid: 'Solid',
  wire: 'Wire',
  wireframe: 'Wireframe',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  file: 'File',
  size: 'Size',
  mesh: 'Mesh',
  boundingBox: 'Bounding box',
  triangles: 'triangles',
  binary: 'Binary STL',
  ascii: 'ASCII STL',
  notLoaded: 'Not loaded',
  drag: 'Drag',
  orbit: 'Orbit',
  scroll: 'Scroll',
  zoom: 'Zoom',
  rightDrag: 'Right-drag',
  pan: 'Pan',
  swipe: 'Swipe',
  rotate: 'Rotate',
  pinch: 'Pinch',
  resetShort: 'Reset',
  azimuth: 'Az',
  elevation: 'El',
}

export const stvSTLCardLabels: StvSTLCardLabels = {
  ...stvSTLViewerLabels,
  badge: '3D · STL',
  openViewer: 'Open viewer',
  downloadShort: 'Download',
  cardHint: 'Drag the model to turn it.',
}

export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m)

/** 1110784 → "1.1 MB" (SI megabytes, one decimal). */
export const formatMb = (bytes: number, locale: string) =>
  `${(bytes / 1e6).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`

/** [24.61, 23.98, 13.6] → "24.6 × 24.0 × 13.6 mm". */
export const formatSize = (size: readonly number[], locale: string) =>
  `${size.map((n) => n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })).join(' × ')} mm`

export const formatCount = (n: number, locale: string) => n.toLocaleString(locale)
