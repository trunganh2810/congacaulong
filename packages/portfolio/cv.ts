import type { CertificateItem } from './types.ts'

export type ContactKey = 'email' | 'phone' | 'linkedin' | 'github' | 'website'
export type ContactValues = Record<ContactKey, string>
export type ContactEnabled = Record<ContactKey, boolean>
export type CvContactState = {
  values: ContactValues
  enabled: ContactEnabled
}
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export const CV_CONTACT_STORAGE_KEY = 'congacaulong-cv-contact-v1'
export const CV_CONTACT_KEYS: ContactKey[] = [
  'email',
  'phone',
  'linkedin',
  'github',
  'website',
]

export function emptyContactValues(): ContactValues {
  return {
    email: '',
    phone: '',
    linkedin: '',
    github: '',
    website: '',
  }
}

export function emptyContactEnabled(): ContactEnabled {
  return {
    email: false,
    phone: false,
    linkedin: false,
    github: false,
    website: false,
  }
}

export function emptyContactState(): CvContactState {
  return {
    values: emptyContactValues(),
    enabled: emptyContactEnabled(),
  }
}

function defaultStorage(): StorageLike | undefined {
  return typeof globalThis.localStorage !== 'undefined'
    ? globalThis.localStorage
    : undefined
}

export function loadContactState(
  storage: StorageLike | undefined = defaultStorage(),
): CvContactState {
  try {
    const raw = storage?.getItem(CV_CONTACT_STORAGE_KEY)
    if (!raw) return emptyContactState()
    const parsed = JSON.parse(raw)
    const values = emptyContactValues()
    const enabled = emptyContactEnabled()
    for (const key of CV_CONTACT_KEYS) {
      values[key] =
        typeof parsed?.values?.[key] === 'string'
          ? parsed.values[key].trim()
          : ''
      enabled[key] = Boolean(parsed?.enabled?.[key]) && Boolean(values[key])
    }
    return { values, enabled }
  } catch {
    return emptyContactState()
  }
}

export function saveContactState(
  values: ContactValues,
  enabled: ContactEnabled,
  storage: StorageLike | undefined = defaultStorage(),
): void {
  try {
    storage?.setItem(
      CV_CONTACT_STORAGE_KEY,
      JSON.stringify({ values, enabled }),
    )
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function clearContactState(
  storage: StorageLike | undefined = defaultStorage(),
): void {
  try {
    storage?.removeItem(CV_CONTACT_STORAGE_KEY)
  } catch {
    // Ignore storage errors.
  }
}

export function formatDisplayUrl(raw: string): string {
  return raw.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
}

export function toSafeUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (
    /^[a-z][a-z0-9+.-]*:/i.test(trimmed) &&
    !/^https?:\/\//i.test(trimmed)
  ) {
    return null
  }
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href
    }
    return null
  } catch {
    return null
  }
}

export function applyContactFormSubmission(
  current: CvContactState,
  incoming: Partial<ContactValues>,
): CvContactState {
  const values = emptyContactValues()
  const enabled = emptyContactEnabled()
  for (const key of CV_CONTACT_KEYS) {
    const next = typeof incoming[key] === 'string' ? incoming[key].trim() : ''
    const hadValue = Boolean(current.values[key])
    values[key] = next
    if (!next) {
      enabled[key] = false
    } else if (!hadValue) {
      enabled[key] = true
    } else {
      enabled[key] = current.enabled[key]
    }
  }
  return { values, enabled }
}

export function formatCertificateTitle(name: string, level?: string): string {
  return level === 'Foundational' ? `${name} – Foundation` : name
}

export function getEarnedCertificates(
  certificates: CertificateItem[],
): CertificateItem[] {
  return certificates.filter((cert) => cert.status !== 'planned')
}

export function formatCertificateSummary(
  certificates: CertificateItem[],
): string {
  if (certificates.length === 0) return ''
  const earned = getEarnedCertificates(certificates).length
  const planned = certificates.length - earned
  if (planned === 0) {
    return `${earned} ${earned === 1 ? 'Certification' : 'Certifications'}`
  }
  if (earned === 0) {
    return `${planned} Planned ${planned === 1 ? 'Certification' : 'Certifications'}`
  }
  return `${earned} Earned · ${planned} Planned`
}
