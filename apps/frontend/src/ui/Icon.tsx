// Ícones em SVG (traço). Para acrescentar um ícone: junte o nome a IconName e o desenho (caminho SVG de 24x24) a CAMINHOS.
export type IconName =
  | 'book' | 'dashboard' | 'users' | 'alert' | 'check' | 'contact' | 'calendar' | 'bell' | 'chart' | 'building' | 'tag'
  | 'shield' | 'clipboard' | 'plus' | 'chevron-down' | 'chevron-right' | 'menu' | 'close' | 'logout' | 'arrow' | 'eye'
  | 'eye-off' | 'phone' | 'whatsapp' | 'user' | 'clock'

const CAMINHOS: Record<IconName, string> = {
  book: 'M12 6.5C10.5 5 8 4.5 4 4.5v13c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-13c-4 0-6.5.5-8 2z M12 6.5v13',
  dashboard: 'M4 4h7v7H4z M13 4h7v4h-7z M13 10h7v10h-7z M4 13h7v7H4z',
  users: 'M16 20v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V20 M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3 M15.5 4.3a3.5 3.5 0 0 1 0 6.4',
  alert: 'M12 3.5l9.5 16.5h-19z M12 10v4.5 M12 17.2v.1',
  check: 'M5 4h14v16H5z M8.5 12l2.5 2.5 4.5-5',
  contact: 'M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M5 20a7 7 0 0 1 14 0',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3.5v4 M16 3.5v4',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z M10 20.5a2 2 0 0 0 4 0',
  chart: 'M4 20V4 M4 20h16 M8 16v-5 M12 16V8 M16 16v-8',
  building: 'M4 20V9l8-5 8 5v11 M9 20v-6h6v6 M4 20h16',
  tag: 'M3.5 12.5V4.5h8l9 9-8 8z M8 8.5v.1',
  shield: 'M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6z M9 12l2 2 4-4',
  clipboard: 'M8 4h8v3H8z M6 5.5H5v15h14v-15h-1 M9 12h6 M9 16h4',
  plus: 'M12 5v14 M5 12h14',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  close: 'M6 6l12 12 M18 6L6 18',
  logout: 'M9 4H5v16h4 M16 8l4 4-4 4 M20 12H9',
  arrow: 'M7 17L17 7 M8 7h9v9',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z',
  'eye-off': 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z M4 4l16 16',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z',
  whatsapp: 'M3.5 20.5l1.4-4.6A8.5 8.5 0 1 1 8.2 19.2z M9.3 8.8c0 3 2.9 5.9 5.9 5.9l1-1.3-1.9-1.1-.8.6c-1-.3-2-1.3-2.3-2.3l.6-.8-1.1-1.9z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 20.5a7.5 7.5 0 0 1 15 0',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
}

export function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={CAMINHOS[name]} />
    </svg>
  )
}
