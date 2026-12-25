import assert from 'node:assert/strict'
import { test } from 'node:test'
import { yearsSince } from '../packages/portfolio/lib.ts'
import { brands } from '../packages/ui/brands.ts'
import { icons } from '../packages/ui/icons.ts'
import { LINKS, NAV, PAGES, SITE, SOCIALS } from '../src/config.ts'
import { FOLDERS, INTRO, PLACES, SHELF } from '../src/data/about.ts'
import { EXPERIMENTS } from '../src/data/experiments.ts'
import {
  EDUCATION,
  EXPERIENCE_SINCE,
  FEATURED,
  IDENTITY,
  LIFE,
  STACK,
  WORK_COMPANIES,
} from '../src/data/home.ts'
import { FOCUS_AREAS, HIGHLIGHTS, PROJECTS, ROLES } from '../src/data/work.ts'
import { GET as getRobots } from '../src/pages/robots.txt.ts'

test('robots.txt endpoint emits allow rule and sitemap URL', async () => {
  const res = await getRobots({
    site: new URL('https://congacaulong.dev'),
  } as Parameters<typeof getRobots>[0])
  assert.equal(res.status, 200)
  const text = await res.text()
  assert.match(text, /User-agent: \*/)
  assert.match(text, /Allow: \//)
  assert.match(text, /Sitemap: https:\/\/congacaulong\.dev\/sitemap-index\.xml/)
})

test('site config defines required fields and keeps personal contact private', () => {
  assert.ok(SITE.title.length > 0)
  assert.ok(SITE.description.length > 0)
  assert.ok(SITE.author.length > 0)
  assert.ok(SITE.lang.length > 0)
  assert.equal(LINKS.email, 'mailto:hello@example.com')
  assert.equal('phone' in LINKS, false)
  assert.ok(SOCIALS.length >= 2)
  assert.ok(NAV.every((item) => item.label && item.href.startsWith('/')))
  assert.deepEqual(Object.keys(PAGES).sort(), [
    'about',
    'blog',
    'experiments',
    'work',
  ])
})

test('home data matches shared icons, brands, and work companies', () => {
  assert.match(EXPERIENCE_SINCE, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(IDENTITY.name, SITE.title)
  assert.ok(Array.isArray(IDENTITY.socials))
  assert.ok(IDENTITY.socials.every((s) => s.brand in brands))
  for (const item of STACK) {
    assert.ok(item.name in brands, `Missing stack brand ${item.name}`)
    assert.ok(item.useCases.length > 0)
  }
  for (const interest of LIFE.interests) {
    assert.ok(interest.icon in icons, `Missing icon ${interest.icon}`)
  }
  assert.equal(FEATURED.certificates.length, 3)
  assert.equal(FEATURED.certificates[1].shortName, 'AWS Solutions Architect')
  assert.equal(FEATURED.certificates[1].featured, true)
  assert.deepEqual(
    WORK_COMPANIES.map((c) => c.title),
    ROLES.map((r) => r.company),
  )
  assert.ok(EDUCATION.school.length > 0)
  assert.ok(EDUCATION.degree.length > 0)
})

test('about data syncs experience years and defines Hanoi location, folders, and shelf', () => {
  assert.equal(INTRO.experienceSince, EXPERIENCE_SINCE)
  assert.ok(INTRO.paragraphs[0].includes(`${yearsSince(EXPERIENCE_SINCE)}+`))
  assert.deepEqual(
    FOLDERS.map((f) => f.category),
    ['backend', 'cloud', 'distributed', 'frontend'],
  )
  assert.equal(PLACES.length, 1)
  assert.match(PLACES[0].note, /Hanoi, Vietnam/)
  assert.ok(PLACES[0].embed.startsWith('https://www.openstreetmap.org/'))
  assert.ok(PLACES[0].link.startsWith('https://www.openstreetmap.org/'))
  assert.equal(SHELF.length, 5)
})

test('work data defines valid roles, projects, and highlights', () => {
  assert.ok(FOCUS_AREAS.length > 0)
  assert.equal(ROLES.length, 3)
  for (const role of ROLES) {
    assert.match(role.start, /^\d{4}-\d{2}$/)
    if (role.end) assert.match(role.end, /^\d{4}-\d{2}$/)
  }
  assert.deepEqual(
    PROJECTS.map((p) => p.title),
    ['Eagle', 'Orbit', 'Weather'],
  )
  for (const project of PROJECTS) {
    assert.ok(project.summary.length > 0)
    assert.ok(project.responsibilities.length > 0)
    assert.ok(project.stack.length > 0)
  }
  assert.equal(HIGHLIGHTS.length, 2)
  for (const h of HIGHLIGHTS) {
    assert.ok(h.problem.length > 0 && h.approach.length > 0 && h.result.length > 0)
    assert.ok(h.impact && h.impact.length > 0)
    assert.ok(h.summary && h.summary.length > 0)
  }
})

test('experiments data has unique slugs and valid fields', () => {
  const slugs = EXPERIMENTS.map((e) => e.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const exp of EXPERIMENTS) {
    assert.ok(exp.title.length > 0)
    assert.ok(exp.cover?.startsWith('/'))
    assert.ok(exp.capabilities.length > 0)
    assert.ok(exp.href.startsWith('https://'))
  }
})
