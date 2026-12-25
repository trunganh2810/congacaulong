import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CONTACT_TOPICS,
  MIN_CONTACT_FILL_MS,
  buildWeb3FormsPayload,
  isLikelySpam,
  validateContactInput,
} from '../packages/portfolio/contact.ts'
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
  buildOsmTileGrid,
  durationSince,
  flattenSkill,
  formatDurationParts,
  formatMonthYear,
  getCertificateSlot,
  getInitialCertificateIndex,
  groupRolesByCompany,
  MONTHS,
  parsePlaceCoordinates,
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

test('getInitialCertificateIndex favors featured flag, middle of 3+, or 0', () => {
  assert.equal(getInitialCertificateIndex([]), 0)
  assert.equal(getInitialCertificateIndex([{}]), 0)
  assert.equal(getInitialCertificateIndex([{}, {}]), 0)
  assert.equal(getInitialCertificateIndex([{}, {}, {}]), 1)
  assert.equal(getInitialCertificateIndex([{}, {}, {}, {}, {}]), 1)
  assert.equal(
    getInitialCertificateIndex([{}, {}, { featured: true }, {}]),
    2,
  )
})

test('getCertificateSlot resolves prev, active, next, and hidden slots with wrap-around', () => {
  // Invalid bounds
  assert.equal(getCertificateSlot(0, 0, 0), 'hidden')
  assert.equal(getCertificateSlot(-1, 0, 3), 'hidden')
  assert.equal(getCertificateSlot(3, 0, 3), 'hidden')

  // 1 item
  assert.equal(getCertificateSlot(0, 0, 1), 'active')

  // 2 items
  assert.equal(getCertificateSlot(0, 0, 2), 'active')
  assert.equal(getCertificateSlot(1, 0, 2), 'next')
  assert.equal(getCertificateSlot(0, 1, 2), 'next')
  assert.equal(getCertificateSlot(1, 1, 2), 'active')

  // 3 items centered on 1
  assert.deepEqual(
    [0, 1, 2].map((i) => getCertificateSlot(i, 1, 3)),
    ['prev', 'active', 'next'],
  )
  // 3 items wrapped around 0 and 2
  assert.deepEqual(
    [0, 1, 2].map((i) => getCertificateSlot(i, 0, 3)),
    ['active', 'next', 'prev'],
  )
  assert.deepEqual(
    [0, 1, 2].map((i) => getCertificateSlot(i, 2, 3)),
    ['next', 'prev', 'active'],
  )

  // 5 items centered on 0 (negative & overflow activeIndex normalized)
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((i) => getCertificateSlot(i, 0, 5)),
    ['active', 'next', 'hidden', 'hidden', 'prev'],
  )
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((i) => getCertificateSlot(i, -1, 5)),
    ['next', 'hidden', 'hidden', 'prev', 'active'],
  )
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((i) => getCertificateSlot(i, 6, 5)),
    ['prev', 'active', 'next', 'hidden', 'hidden'],
  )
})

test('parsePlaceCoordinates prefers explicit fields and falls back to embed/link URLs', () => {
  assert.deepEqual(
    parsePlaceCoordinates({
      lat: 21.0285,
      lon: 105.8542,
      zoom: 12,
      embed: 'https://www.openstreetmap.org/export/embed.html?marker=0%2C0',
      link: 'https://www.openstreetmap.org/?mlat=1&mlon=2#map=15/1/2',
    }),
    { lat: 21.0285, lon: 105.8542, zoom: 12 },
  )

  assert.deepEqual(
    parsePlaceCoordinates({
      embed:
        'https://www.openstreetmap.org/export/embed.html?bbox=0&layer=mapnik&marker=21.0285%2C105.8542',
      link: 'https://www.openstreetmap.org/?mlat=21.0285&mlon=105.8542#map=14/21.0285/105.8542',
    }),
    { lat: 21.0285, lon: 105.8542, zoom: 14 },
  )

  assert.deepEqual(
    parsePlaceCoordinates({
      embed: 'https://example.com/no-marker',
      link: 'https://www.openstreetmap.org/?mlat=10.7769&mlon=106.7009',
    }),
    { lat: 10.7769, lon: 106.7009, zoom: 13 },
  )
})

test('buildOsmTileGrid computes centered tile counts, integer offsets, and antimeridian wrap', () => {
  const grid = buildOsmTileGrid(21.0285, 105.8542, 13, 7, 3)
  assert.equal(grid.width, 7 * 256)
  assert.equal(grid.height, 3 * 256)
  assert.equal(grid.tiles.length, 21)
  assert.equal(Number.isInteger(grid.offsetX), true)
  assert.equal(Number.isInteger(grid.offsetY), true)

  const center = grid.tiles.find((t) => t.col === 3 && t.row === 1)!
  assert.equal(center.z, 13)
  assert.equal(center.url, `https://tile.openstreetmap.org/13/${center.x}/${center.y}.png`)

  // Wrap around antimeridian (lon = 179.9)
  const wrapped = buildOsmTileGrid(0, 179.9, 2, 5, 1)
  assert.equal(wrapped.tiles.length, 5)
  assert.ok(wrapped.tiles.every((t) => t.x >= 0 && t.x < 4))
  assert.ok(wrapped.tiles.some((t) => t.x === 0))
})

// --- contact.ts ---

test('validateContactInput trims valid input, normalizes unknown topic, and rejects invalid fields', () => {
  const valid = validateContactInput({
    name: '  Jane Doe  ',
    email: '  jane@company.com ',
    topic: 'Consulting',
    message: '  We have a Senior Backend role we would love to share.  ',
  })
  assert.equal(valid.ok, true)
  if (valid.ok) {
    assert.deepEqual(valid.data, {
      name: 'Jane Doe',
      email: 'jane@company.com',
      topic: 'Consulting',
      message: 'We have a Senior Backend role we would love to share.',
    })
  }

  const fallbackTopic = validateContactInput({
    name: 'Jane',
    email: 'jane@company.com',
    topic: 'Unknown',
    message: 'Hello, reaching out about an opportunity.',
  })
  assert.equal(fallbackTopic.ok, true)
  if (fallbackTopic.ok) {
    assert.equal(fallbackTopic.data.topic, CONTACT_TOPICS[0])
  }

  assert.deepEqual(
    validateContactInput({ name: 'A', email: 'jane@company.com', message: 'Long enough message' }),
    { ok: false, field: 'name', error: 'Please enter your name.' },
  )
  assert.deepEqual(
    validateContactInput({ name: 'Jane', email: 'not-an-email', message: 'Long enough message' }),
    { ok: false, field: 'email', error: 'Please enter a valid email address.' },
  )
  assert.deepEqual(
    validateContactInput({ name: 'Jane', email: 'jane@company.com', message: 'Too short' }),
    { ok: false, field: 'message', error: 'Please write at least 10 characters in your message.' },
  )
})

test('isLikelySpam detects filled honeypot and fast bot submissions', () => {
  assert.equal(isLikelySpam('spam-bot', 1000, 10000), true)
  assert.equal(isLikelySpam('', 1000, 1000 + MIN_CONTACT_FILL_MS - 1), true)
  assert.equal(isLikelySpam('   ', 1000, 1000 + MIN_CONTACT_FILL_MS), false)
  assert.equal(isLikelySpam(undefined, 0, 500), false)
})

test('buildWeb3FormsPayload formats subject, replyto, and botcheck', () => {
  const payload = buildWeb3FormsPayload(
    'test-key',
    {
      name: 'Jane Doe',
      email: 'jane@company.com',
      topic: 'Job Opportunity',
      message: 'Interested in connecting regarding a backend role.',
    },
    'Anh Le Trung',
  )
  assert.deepEqual(payload, {
    access_key: 'test-key',
    subject: '[Anh Le Trung] Job Opportunity — Jane Doe',
    from_name: 'Jane Doe',
    replyto: 'jane@company.com',
    name: 'Jane Doe',
    email: 'jane@company.com',
    topic: 'Job Opportunity',
    message: 'Interested in connecting regarding a backend role.',
    botcheck: false,
  })
})
