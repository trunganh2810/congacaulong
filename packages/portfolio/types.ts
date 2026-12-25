import type { IconName } from '@terrazzo/ui'

export type Link = { label: string; href: string; external?: boolean }

export type SocialIconLink = { label: string; href: string; brand: string }

export type Identity = {
  eyebrow?: string
  avatar: string
  avatarAlt: string
  name: string
  role: string
  socials: SocialIconLink[]
  statement: string
  primary: Link
  secondary: Link
  location?: Link
  meta: { label: string; value: string; since?: string }[]
}

export type Now = {
  role: string
  building: string
  exploring: string[]
  updated: string
}

export type CertificateStatus = 'earned' | 'planned'

export type CertificateItem = {
  name: string
  shortName?: string
  level?: string
  image: string
  /** Official provider certificate image shown on the back face on hover. */
  certificateImage?: string
  href?: string
  /** Defaults to 'earned' when omitted. */
  status?: CertificateStatus
  /** Pin this certificate as the initial centered item in the slider. */
  featured?: boolean
}

export type Featured = {
  name: string
  description?: string
  certificates?: CertificateItem[]
  tags?: string[]
  caption?: string
  href?: string
  external?: boolean
}

export type Building = {
  status: string
  title: string
  summary: string
  tags: string[]
  href: string
}

export type StackItem = { name: string; useCases: string[] }

export type IconLink = Link & { icon: IconName }

export type InterestItem = {
  label: string
  detail?: string
  icon: IconName
  span?: 2
}

export type Experiment = {
  slug: string
  title: string
  kind: string
  blurb: string
  overview: string
  /** "What I built" paragraph on the detail page. */
  built: string
  builtFor: string[]
  capabilities: string[]
  href: string
  external?: boolean
  action: string
  /** Image under public/, e.g. `/experiments/aurora.svg`. */
  cover?: string
}

export type RoleSection = { title: string; items: string[] }

export type RoleSkill =
  | string
  | {
      label: string
      highlight?: boolean
      tone?: 'amber' | 'blue'
      services?: string[]
    }

export type Role = {
  company: string
  companyUrl?: string
  avatar?: string
  title: string
  /** `YYYY-MM`; the timeline formats as MMM YYYY. */
  start: string
  /** Leave out for a current role. */
  end?: string
  type?: string
  summary?: string
  sections?: RoleSection[]
  skills?: RoleSkill[]
  /** Start collapsed instead of open. */
  collapsed?: boolean
}

export type Highlight = {
  title: string
  context: string
  problem: string
  approach: string
  result: string
  /** Short quantified impact pill shown on the Home Page summary card. */
  impact?: string
  /** Concise 1-sentence summary shown on the Home Page; falls back to `result`. */
  summary?: string
  stack?: string[]
}

export type ProjectItem = {
  title: string
  context?: string
  summary: string
  duration: string
  teamSize: string
  role: string
  responsibilities: string[]
  stack: RoleSkill[]
  href?: string
  repo?: string
}

export type Folder = { id: string; category: string; tools: string[] }

export type Place = {
  id: string
  code: string
  label: string
  note: string
  coords: string
  /** Optional explicit coordinates used by the zero-WebGL 2D raster tile map. */
  lat?: number
  lon?: number
  zoom?: number
  /** OpenStreetMap export/embed URL. */
  embed: string
  link: string
}

export type ShelfItem = {
  title: string
  subtitle: string
  category?: string
  note: string
}

export type LogEntry = { date: string; label: string; href?: string }

export type WritingLang = 'en' | 'vi'

export type WritingVariant = {
  lang: WritingLang
  title: string
  description: string
  href: string
  date: string
  readingTime: string
}

export type WritingItem = {
  title: string
  description: string
  href: string
  date: string
  readingTime: string
  tags: string[]
  lang?: WritingLang
  variants?: Partial<Record<WritingLang, WritingVariant>>
}

export type EducationItem = {
  school: string
  degree: string
  period: string
  avatar: string
}
