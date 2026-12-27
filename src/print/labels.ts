import type { StvPrintViewerLabels } from '../types'

/** English defaults of every StvPrintViewer string; translate by passing a partial `labels` object. */
export const stvPrintViewerLabels: StvPrintViewerLabels = {
  stage: '{names} in 3D',
  stageHelp:
    'Left and right arrow keys turn the piece, up and down tilt it, Enter turns it over, 0 resets the view, A turns auto-rotate on or off, F opens fullscreen.',
  stageHelpPieces: 'Number keys choose the piece.',
  frontAlt: '{name}, front',
  backAlt: '{name}, back',
  controls: 'Viewer controls',
  pieces: 'Piece',
  choosePiece: 'Choose piece',
  reset: 'Reset view',
  autoRotate: 'Auto-rotate',
  front: 'Front',
  back: 'Back',
  turnOver: 'Turn over',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  piece: 'Piece',
  format: 'Format',
  sides: 'Sides',
  frontAndBack: 'Front and back',
  drag: 'Drag',
  turn: 'Turn',
  click: 'Click',
  swipe: 'Swipe',
  enterKey: 'Enter',
  resetShort: 'Reset',
}
