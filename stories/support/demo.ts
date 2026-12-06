/** Demo content for the V2 stories (texts from the FigCraft board and the website). */
import type { NavLink, CarouselScreen, TerminalLine } from '../../src/types'
import screenTasks from '../assets/screen-tasks.webp'
import screenShopping from '../assets/screen-shopping.webp'
import screenCatalogue from '../assets/screen-catalogue.webp'
import screenItem from '../assets/screen-item.webp'
import screenSettings from '../assets/screen-settings.webp'
import placeholderList from '../assets/placeholder-screen-list.webp'
import placeholderGrid from '../assets/placeholder-screen-grid.webp'

export const navLinks: NavLink[] = [
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

export const screens: CarouselScreen[] = [
  { src: screenTasks, alt: 'Todoz task list with three open tasks', caption: 'Tasks' },
  { src: screenShopping, alt: 'Shopping list grouped by aisle', caption: 'Shopping' },
  { src: screenCatalogue, alt: 'Catalogue of saved items', caption: 'Catalogue' },
  { src: screenItem, alt: 'Detail of one item with quantity and notes', caption: 'Item' },
  { src: screenSettings, alt: 'Settings with sync and theme options', caption: 'Settings' },
]

/** `start` and `second` are neutral generated placeholder screens (no real app). */
export const phones = { start: placeholderList, second: placeholderGrid, tasks: screenTasks }

export const terminalLines: TerminalLine[] = [
  { prompt: '$ ', text: 'docker compose up -d' },
  { text: '[+] Running 1/1', muted: true },
  { text: 'factorio | Factorio 2.0.77 (headless)' },
  { prompt: '$ ', text: '', cursor: true },
]

export const bullets = [
  'Builds web apps end to end for a major automotive client: Vue.js and TypeScript in the frontend, PHP / Laravel in the backend.',
  'Designs the screens in FigCraft first and turns them into components with an agentic design-to-code workflow.',
  'Runs the Docker based dev and test environments of the team.',
]
