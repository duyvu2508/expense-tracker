import {
  AirplaneTiltIcon,
  BarbellIcon,
  BookIcon,
  BriefcaseIcon,
  BusIcon,
  CameraIcon,
  CoffeeIcon,
  CreditCardIcon,
  DeviceMobileIcon,
  DropIcon,
  FilmSlateIcon,
  ForkKnifeIcon,
  GameControllerIcon,
  GiftIcon,
  GlobeIcon,
  GraduationCapIcon,
  HeartbeatIcon,
  HouseIcon,
  type Icon,
  LightningIcon,
  MapPinIcon,
  MonitorIcon,
  MusicNoteIcon,
  PackageIcon,
  PawPrintIcon,
  ScissorsIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SquaresFourIcon,
  SunIcon,
  TagIcon,
  TShirtIcon,
  UmbrellaIcon,
  WrenchIcon
} from 'phosphor-react-native'

/**
 * The API stores a category's icon and colour as stable keys (`"coffee"`, `"orange_500"`).
 * The app decides how they look, so the visual language can change without migrating data.
 */
const ICONS: Record<string, Icon> = {
  activity: HeartbeatIcon,
  award: GraduationCapIcon,
  barbell: BarbellIcon,
  book: BookIcon,
  briefcase: BriefcaseIcon,
  camera: CameraIcon,
  coffee: CoffeeIcon,
  'credit-card': CreditCardIcon,
  'dollar-sign': CreditCardIcon,
  droplet: DropIcon,
  film: FilmSlateIcon,
  food: ForkKnifeIcon,
  game: GameControllerIcon,
  gift: GiftIcon,
  globe: GlobeIcon,
  grid: SquaresFourIcon,
  heart: HeartbeatIcon,
  home: HouseIcon,
  'map-pin': MapPinIcon,
  monitor: MonitorIcon,
  music: MusicNoteIcon,
  navigation: AirplaneTiltIcon,
  package: PackageIcon,
  pet: PawPrintIcon,
  scissors: ScissorsIcon,
  shirt: TShirtIcon,
  'shopping-bag': ShoppingBagIcon,
  'shopping-cart': ShoppingCartIcon,
  smartphone: DeviceMobileIcon,
  sun: SunIcon,
  tag: TagIcon,
  tool: WrenchIcon,
  truck: BusIcon,
  umbrella: UmbrellaIcon,
  wifi: GlobeIcon,
  zap: LightningIcon
}

export function categoryIcon(key: string): Icon {
  return ICONS[key] ?? TagIcon
}

/** Muted, print-like inks instead of saturated UI colours. */
const PALETTE: Record<string, string> = {
  amber_500: '#b08a2e',
  blue_500: '#3e6b8a',
  emerald_500: '#3f7d5c',
  gray_500: '#7a776e',
  indigo_500: '#4d5a8c',
  lime_600: '#6f7f35',
  orange_500: '#c0693a',
  pink_500: '#b5566b',
  purple_500: '#7a5a8c',
  red_500: '#a8392c',
  rose_500: '#9c4a5a',
  sky_500: '#4f86a6',
  teal_500: '#2f7a7a',
  yellow_600: '#b08a2e'
}

export function categoryColor(key: string): string {
  return PALETTE[key] ?? PALETTE.gray_500
}

/** Alpha (hex) of the light tile behind a category glyph. */
const TINT_ALPHA = '2e'

/** The category colour washed out to a light tile, for badges and selected states. */
export function categoryTint(key: string): string {
  return `${categoryColor(key)}${TINT_ALPHA}`
}

/** Icon keys offered when creating a category (stored as-is by the API). */
export const CATEGORY_ICON_KEYS = [
  'tag',
  'food',
  'home',
  'book',
  'award',
  'pet',
  'barbell',
  'gift',
  'shirt',
  'game',
  'music',
  'camera',
  'smartphone',
  'monitor',
  'droplet',
  'sun',
  'umbrella',
  'scissors',
  'tool',
  'navigation',
  'package',
  'shopping-cart',
  'credit-card',
  'briefcase'
] as const

/** Colour keys offered when creating a category. */
export const CATEGORY_COLOR_KEYS = [
  'teal_500',
  'emerald_500',
  'lime_600',
  'amber_500',
  'orange_500',
  'red_500',
  'rose_500',
  'pink_500',
  'purple_500',
  'indigo_500',
  'blue_500',
  'sky_500'
] as const
