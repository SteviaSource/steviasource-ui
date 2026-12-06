import { create } from 'storybook/theming/create'

/** SteviaSource brand for the Storybook UI (manager) and the docs pages: ink on paper, square, no blue. */
const INK = '#0A0A0A'
const PAPER = '#FFFFFF'
const fontBase = "'Fira Sans', system-ui, -apple-system, 'Segoe UI', sans-serif"
const fontCode = "'Hack', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"

const brandMark =
  `<span style="display:inline-flex;align-items:center;gap:10px;font-family:${fontCode.replace(/'/g, '&quot;')};` +
  `font-weight:700;font-size:14px;letter-spacing:0.02em;color:${INK}">` +
  `<span aria-hidden="true" style="width:12px;height:12px;background:${INK};flex:none"></span>SteviaSource UI</span>`

export const brandTheme = create({
  base: 'light',
  brandTitle: brandMark,
  brandUrl: './',
  brandTarget: '_self',

  colorPrimary: INK,
  colorSecondary: INK,

  appBg: PAPER,
  appContentBg: PAPER,
  appPreviewBg: PAPER,
  appHoverBg: '#F2F2F2',
  appBorderColor: '#D4D4D4',
  appBorderRadius: 0,

  fontBase,
  fontCode,

  textColor: INK,
  textInverseColor: PAPER,
  textMutedColor: '#686868',

  barBg: PAPER,
  barTextColor: '#474747',
  barSelectedColor: INK,
  barHoverColor: INK,

  buttonBg: PAPER,
  buttonBorder: '#D4D4D4',
  booleanBg: '#F2F2F2',
  booleanSelectedBg: PAPER,

  inputBg: PAPER,
  inputBorder: '#D4D4D4',
  inputTextColor: INK,
  inputBorderRadius: 0,
})

/** Docs pages use the same colours; the brand mark is not shown there. */
export const docsTheme = create({ ...brandTheme, brandTitle: 'SteviaSource UI' })
