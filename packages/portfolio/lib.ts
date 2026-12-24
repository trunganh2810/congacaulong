import type { LogEntry, Role, RoleSkill } from './types.ts'

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

export type DurationParts = {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
}

export type CompanyGroup = {
  company: string
  url?: string
  avatar?: string
  current: boolean
  roles: Role[]
}

/** Whole completed years since a `YYYY-MM-DD` date, matching IdentityTile's calendar counter. */
export function yearsSince(since: string, asOf = new Date()): number {
  const [sy, sm, sd] = since.split('-').map(Number)
  if (!sy || !sm || !sd) return 0
  let years = asOf.getFullYear() - sy
  let months = asOf.getMonth() + 1 - sm
  const days = asOf.getDate() - sd
  if (days < 0) months -= 1
  if (months < 0) years -= 1
  return Math.max(0, years)
}

/** Calendar years/months/days plus current wall-clock time since a `YYYY-MM-DD` date. */
export function durationSince(since: string, now = new Date()): DurationParts {
  const [sy, sm, sd] = since.split('-').map(Number)
  if (!sy || !sm || !sd) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  let years = now.getFullYear() - sy
  let months = now.getMonth() + 1 - sm
  let days = now.getDate() - sd
  if (days < 0) {
    months -= 1
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
  }
}

/** Formatted date and time lines matching IdentityTile's live experience counter. */
export function formatDurationParts(
  since: string,
  now = new Date(),
): { dateText: string; timeText: string } {
  const { years: y, months: m, days: d, hours, minutes, seconds } =
    durationSince(since, now)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    dateText: `${y} ${y === 1 ? 'year' : 'years'} ${m} ${m === 1 ? 'month' : 'months'} ${d} ${d === 1 ? 'day' : 'days'}`,
    timeText: `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`,
  }
}

/** Format `YYYY-MM` as `MMM YYYY`, falling back to the year when month is missing/invalid. */
export function formatMonthYear(ym: string): string {
  const [year, month] = ym.split('-')
  const monthIdx = Number(month) - 1
  if (!month || Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return year
  }
  return `${MONTHS[monthIdx]} ${year}`
}

/** Group roles by company while preserving insertion order and tracking current status. */
export function groupRolesByCompany(roles: Role[]): CompanyGroup[] {
  const companies = new Map<string, CompanyGroup>()
  for (const role of roles) {
    const entry = companies.get(role.company) ?? {
      company: role.company,
      current: false,
      roles: [],
    }
    entry.roles.push(role)
    entry.url ??= role.companyUrl
    entry.avatar ??= role.avatar
    entry.current ||= !role.end
    companies.set(role.company, entry)
  }
  return [...companies.values()]
}

/** Render a RoleSkill as a flat string for printable views. */
export function flattenSkill(skill: RoleSkill): string {
  if (typeof skill === 'string') return skill
  if (skill.services?.length) {
    return `${skill.label} (${skill.services.join(', ')})`
  }
  return skill.label
}

/** Whole years since the earliest role started. */
export function yearsOfExperience(roles: Role[], asOf = new Date()): number {
  const earliest = roles.map((role) => role.start).sort()[0]
  if (!earliest) return 0
  const [year, month] = earliest.split('-').map(Number)
  const years =
    asOf.getFullYear() - year - (asOf.getMonth() + 1 < month ? 1 : 0)
  return Math.max(years, 0)
}

/**
 * Newest five entries from posts (series collapse to their first part) and
 * role starts, dated `YYYY.MM.DD` / `YYYY.MM`.
 */
export function buildLog(
  posts: {
    title: string
    href: string
    pubDate: string
    series?: { slug: string; title: string; part: number }
  }[],
  roles: Role[],
  rolesHref = '/work/',
): LogEntry[] {
  const seen = new Set<string>()
  const entries: LogEntry[] = []

  for (const post of posts) {
    const date = post.pubDate.slice(0, 10).replaceAll('-', '.')
    const series = post.series
    if (!series) {
      entries.push({ date, label: post.title, href: post.href })
      continue
    }
    if (seen.has(series.slug)) continue
    seen.add(series.slug)
    const first = posts
      .filter((p) => p.series?.slug === series.slug)
      .sort((a, b) => a.series!.part - b.series!.part)[0]
    entries.push({ date, label: series.title, href: first.href })
  }

  for (const role of roles) {
    entries.push({
      date: role.start.replace('-', '.'),
      label: `${role.title} · ${role.company}`,
      href: rolesHref,
    })
  }

  return entries.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
}
