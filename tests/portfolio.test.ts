import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  applyContactFormSubmission,
  clearContactState,
  CV_CONTACT_KEYS,
  CV_CONTACT_STORAGE_KEY,
  emptyContactEnabled,
  emptyContactState,
  emptyContactValues,
  formatCertificateSummary,
  formatCertificateTitle,
  formatDisplayUrl,
  getEarnedCertificates,
  loadContactState,
  saveContactState,
  toSafeUrl,
  type StorageLike,
} from '../packages/portfolio/cv.ts'
import {
  buildLog,
  durationSince,
  flattenSkill,
  formatDurationParts,
  formatMonthYear,
  groupRolesByCompany,
  MONTHS,
  yearsOfExperience,
  yearsSince,
} from '../packages/portfolio/lib.ts'

// --- lib.ts ---

test('yearsSince handles invalid dates, borrows, exact anniversaries, and future dates', () => {
  assert.equal(yearsSince(''), 0)
  assert.equal(yearsSince('abc'), 0)
  assert.equal(yearsSince('2020-00-01'), 0)
  assert.equal(yearsSince('2015-07-01', new Date(2026, 6, 1)), 11)
  assert.equal(yearsSince('2015-07-02', new Date(2026, 6, 1)), 10)
  assert.equal(yearsSince('2015-08-01', new Date(2026, 6, 15)), 10)
  assert.equal(yearsSince('2030-01-01', new Date(2026, 6, 1)), 0)
  assert.ok(yearsSince('2015-07-01') >= 10)
})

test('durationSince and formatDurationParts handle singular, plural, borrows, and invalid input', () => {
  assert.deepEqual(durationSince('invalid', new Date(2026, 5, 10, 9, 5, 3)), {
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })

  // Exact 1 year 1 month 1 day -> singular labels + zero-padded time
  const singular = formatDurationParts(
    '2025-06-09',
    new Date(2026, 6, 10, 4, 5, 6),
  )
  assert.equal(singular.dateText, '1 year 1 month 1 day')
  assert.equal(singular.timeText, '04h 05m 06s')

  // Day borrow across leap-year February (2024 has 29 days)
  const leapBorrow = durationSince('2020-02-20', new Date(2024, 2, 10, 12, 30, 45))
  assert.deepEqual(leapBorrow, {
    years: 4,
    months: 0,
    days: 19,
    hours: 12,
    minutes: 30,
    seconds: 45,
  })

  // Day borrow across non-leap February (2025 has 28 days) + month borrow across year boundary
  const nonLeapBorrow = durationSince('2024-04-20', new Date(2025, 2, 10, 1, 2, 3))
  assert.deepEqual(nonLeapBorrow, {
    years: 0,
    months: 10,
    days: 18,
    hours: 1,
    minutes: 2,
    seconds: 3,
  })

  // Future date clamped to 0
  const future = formatDurationParts('2035-01-01', new Date(2026, 0, 1, 0, 0, 0))
  assert.equal(future.dateText, '0 years 0 months 0 days')
  assert.equal(future.timeText, '00h 00m 00s')

  // Default `now` parameter
  const live = formatDurationParts('2015-07-01')
  assert.match(live.dateText, /^\d+ years? \d+ months? \d+ days?$/)
  assert.match(live.timeText, /^\d{2}h \d{2}m \d{2}s$/)
})

test('yearsOfExperience handles empty list, unsorted roles, and month boundary', () => {
  assert.equal(yearsOfExperience([]), 0)
  const roles = [
    { company: 'Acme', title: 'Engineer', start: '2020-06' },
    { company: 'Initech', title: 'Intern', start: '2018-07', end: '2020-05' },
  ]
  assert.equal(yearsOfExperience(roles, new Date(2026, 6, 1)), 8)
  assert.equal(yearsOfExperience(roles, new Date(2026, 5, 1)), 7)
  assert.equal(
    yearsOfExperience([{ company: 'F', title: 'Dev', start: '2030-01' }], new Date(2026, 0, 1)),
    0,
  )
  assert.ok(yearsOfExperience(roles) >= 7)
})

test('buildLog merges posts, collapses series to first part, appends roles, and caps at 5', () => {
  const posts = [
    { title: 'Standalone', href: '/blog/a/', pubDate: '2026-10-01' },
    {
      title: 'Part 2',
      href: '/blog/b/',
      pubDate: '2026-09-01',
      series: { slug: 'ds', title: 'Design system', part: 2 },
    },
    {
      title: 'Part 1',
      href: '/blog/c/',
      pubDate: '2026-08-01',
      series: { slug: 'ds', title: 'Design system', part: 1 },
    },
    { title: 'Older 1', href: '/blog/d/', pubDate: '2026-07-01' },
    { title: 'Older 2', href: '/blog/e/', pubDate: '2026-06-01' },
  ]
  const roles = [
    { company: 'Acme', title: 'Engineer', start: '2020-06' },
    { company: 'Initech', title: 'Intern', start: '2018-07', end: '2020-05' },
  ]
  const log = buildLog(posts, roles, '/career/')
  assert.equal(log.length, 5)
  assert.deepEqual(
    log.map((e) => e.label),
    ['Standalone', 'Design system', 'Older 1', 'Older 2', 'Engineer · Acme'],
  )
  assert.equal(log[1].href, '/blog/c/')
  assert.equal(log[4].href, '/career/')

  const defaultHref = buildLog([], [{ company: 'X', title: 'Y', start: '2022-01' }])
  assert.equal(defaultHref[0].href, '/work/')
})

test('formatMonthYear formats valid YYYY-MM and falls back to year otherwise', () => {
  assert.equal(MONTHS.length, 12)
  assert.equal(formatMonthYear('2015-07'), 'Jul 2015')
  assert.equal(formatMonthYear('2021-04'), 'Apr 2021')
  assert.equal(formatMonthYear('2020-12'), 'Dec 2020')
  assert.equal(formatMonthYear('2021'), '2021')
  assert.equal(formatMonthYear('2021-00'), '2021')
  assert.equal(formatMonthYear('2021-13'), '2021')
  assert.equal(formatMonthYear('2021-ab'), '2021')
})

test('groupRolesByCompany merges roles, keeps metadata, and marks current employers', () => {
  const groups = groupRolesByCompany([
    {
      company: 'Acme',
      companyUrl: 'https://acme.test',
      avatar: '/acme.png',
      title: 'Senior',
      start: '2022-01',
    },
    {
      company: 'Acme',
      title: 'Junior',
      start: '2020-01',
      end: '2021-12',
    },
    {
      company: 'PastCo',
      title: 'Dev',
      start: '2018-01',
      end: '2019-12',
    },
  ])
  assert.equal(groups.length, 2)
  assert.equal(groups[0].company, 'Acme')
  assert.equal(groups[0].url, 'https://acme.test')
  assert.equal(groups[0].avatar, '/acme.png')
  assert.equal(groups[0].current, true)
  assert.equal(groups[0].roles.length, 2)
  assert.equal(groups[1].company, 'PastCo')
  assert.equal(groups[1].current, false)
})

test('flattenSkill handles string skills, services, and plain objects', () => {
  assert.equal(flattenSkill('Java'), 'Java')
  assert.equal(
    flattenSkill({ label: 'AWS', services: ['RDS', 'S3'] }),
    'AWS (RDS, S3)',
  )
  assert.equal(flattenSkill({ label: 'Azure', services: [] }), 'Azure')
  assert.equal(flattenSkill({ label: 'Docker' }), 'Docker')
})

// --- cv.ts ---

function createMemoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

test('empty contact helpers return clean blank state', () => {
  assert.equal(CV_CONTACT_KEYS.length, 5)
  assert.deepEqual(emptyContactValues(), {
    email: '',
    phone: '',
    linkedin: '',
    github: '',
    website: '',
  })
  assert.deepEqual(emptyContactEnabled(), {
    email: false,
    phone: false,
    linkedin: false,
    github: false,
    website: false,
  })
  assert.deepEqual(emptyContactState().values, emptyContactValues())
})

test('loadContactState, saveContactState, and clearContactState handle valid, invalid, and throwing storage', () => {
  const mem = createMemoryStorage()
  assert.deepEqual(loadContactState(mem), emptyContactState())
  assert.deepEqual(loadContactState(undefined), emptyContactState())

  const values = { ...emptyContactValues(), email: 'test@example.com', github: 'github.com/demo' }
  const enabled = { ...emptyContactEnabled(), email: true, github: false }
  saveContactState(values, enabled, mem)
  assert.ok(mem.data.has(CV_CONTACT_STORAGE_KEY))

  const loaded = loadContactState(mem)
  assert.equal(loaded.values.email, 'test@example.com')
  assert.equal(loaded.enabled.email, true)
  assert.equal(loaded.values.github, 'github.com/demo')
  assert.equal(loaded.enabled.github, false)

  // Non-string values & enabled without value get sanitized
  mem.setItem(
    CV_CONTACT_STORAGE_KEY,
    JSON.stringify({
      values: { email: '  user@example.com  ', phone: 12345 },
      enabled: { email: true, phone: true, website: true },
    }),
  )
  const sanitized = loadContactState(mem)
  assert.equal(sanitized.values.email, 'user@example.com')
  assert.equal(sanitized.enabled.email, true)
  assert.equal(sanitized.values.phone, '')
  assert.equal(sanitized.enabled.phone, false)
  assert.equal(sanitized.enabled.website, false)

  // Corrupt JSON
  mem.setItem(CV_CONTACT_STORAGE_KEY, '{not-json')
  assert.deepEqual(loadContactState(mem), emptyContactState())

  clearContactState(mem)
  assert.equal(mem.data.size, 0)

  // Throwing storage is swallowed gracefully
  const broken: StorageLike = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('quota')
    },
    removeItem: () => {
      throw new Error('blocked')
    },
  }
  assert.deepEqual(loadContactState(broken), emptyContactState())
  assert.doesNotThrow(() => saveContactState(values, enabled, broken))
  assert.doesNotThrow(() => clearContactState(broken))

  // Default globalThis.localStorage branch when present
  const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    value: mem,
    configurable: true,
    writable: true,
  })
  try {
    saveContactState(values, enabled)
    assert.equal(loadContactState().values.email, 'test@example.com')
    clearContactState()
    assert.equal(loadContactState().values.email, '')
  } finally {
    if (prevDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', prevDescriptor)
    } else {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  }
})

test('formatDisplayUrl and toSafeUrl normalize valid URLs and reject unsafe schemes', () => {
  assert.equal(formatDisplayUrl('https://www.example.com/profile/'), 'example.com/profile')
  assert.equal(formatDisplayUrl('http://example.org/'), 'example.org')
  assert.equal(formatDisplayUrl('github.com/demo'), 'github.com/demo')

  assert.equal(toSafeUrl(''), null)
  assert.equal(toSafeUrl('   '), null)
  assert.equal(toSafeUrl('example.com'), 'https://example.com/')
  assert.equal(toSafeUrl('http://example.com/a'), 'http://example.com/a')
  assert.equal(toSafeUrl('https://example.com/a'), 'https://example.com/a')
  assert.equal(toSafeUrl('javascript:alert(1)'), null)
  assert.equal(toSafeUrl('data:text/html,hi'), null)
  assert.equal(toSafeUrl('ftp://example.com'), null)
  assert.equal(toSafeUrl('https://[invalid'), null)
})

test('applyContactFormSubmission handles new, updated, preserved, and cleared values', () => {
  const initial = {
    values: {
      ...emptyContactValues(),
      email: 'old@example.com',
      github: 'github.com/old',
    },
    enabled: {
      ...emptyContactEnabled(),
      email: true,
      github: false,
    },
  }
  const next = applyContactFormSubmission(initial, {
    email: '',
    phone: '  +00 123 456  ',
    github: '  github.com/new  ',
  })
  assert.equal(next.values.email, '')
  assert.equal(next.enabled.email, false)
  assert.equal(next.values.phone, '+00 123 456')
  assert.equal(next.enabled.phone, true)
  assert.equal(next.values.github, 'github.com/new')
  assert.equal(next.enabled.github, false)
  assert.equal(next.values.linkedin, '')
  assert.equal(next.enabled.linkedin, false)
})

test('formatCertificateTitle appends Foundation only for Foundational level', () => {
  assert.equal(
    formatCertificateTitle('AWS Certified Cloud Practitioner', 'Foundational'),
    'AWS Certified Cloud Practitioner – Foundation',
  )
  assert.equal(
    formatCertificateTitle('AWS Certified Solutions Architect – Associate', 'Associate'),
    'AWS Certified Solutions Architect – Associate',
  )
  assert.equal(
    formatCertificateTitle('AWS Certified AI Practitioner'),
    'AWS Certified AI Practitioner',
  )
})

test('getEarnedCertificates filters out planned items and keeps earned/default items', () => {
  const certs = [
    { name: 'A', image: '/a.png', status: 'earned' as const },
    { name: 'B', image: '/b.png', status: 'planned' as const },
    { name: 'C', image: '/c.png' },
  ]
  assert.deepEqual(
    getEarnedCertificates(certs).map((c) => c.name),
    ['A', 'C'],
  )
})

test('formatCertificateSummary formats empty, earned-only, planned-only, and mixed counts', () => {
  assert.equal(formatCertificateSummary([]), '')
  assert.equal(
    formatCertificateSummary([{ name: 'A', image: '/a.png', status: 'earned' }]),
    '1 Certification',
  )
  assert.equal(
    formatCertificateSummary([
      { name: 'A', image: '/a.png' },
      { name: 'B', image: '/b.png', status: 'earned' },
      { name: 'C', image: '/c.png' },
    ]),
    '3 Certifications',
  )
  assert.equal(
    formatCertificateSummary([{ name: 'A', image: '/a.png', status: 'planned' }]),
    '1 Planned Certification',
  )
  assert.equal(
    formatCertificateSummary([
      { name: 'A', image: '/a.png', status: 'planned' },
      { name: 'B', image: '/b.png', status: 'planned' },
      { name: 'C', image: '/c.png', status: 'planned' },
    ]),
    '3 Planned Certifications',
  )
  assert.equal(
    formatCertificateSummary([
      { name: 'A', image: '/a.png', status: 'earned' },
      { name: 'B', image: '/b.png', status: 'planned' },
      { name: 'C', image: '/c.png', status: 'planned' },
    ]),
    '1 Earned · 2 Planned',
  )
})
