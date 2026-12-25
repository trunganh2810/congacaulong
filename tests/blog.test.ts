import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildDateLanes,
  buildLabelLanes,
  buildSeriesCatalog,
  buildSeriesFromPosts,
  buildSeriesLanes,
  clubPosts,
  filterPosts,
  formatPartIndex,
  formatPostDate,
  formatReadingTime,
  getAllTags,
  getFeaturedJournal,
  getReadingTime,
  getSeriesForPost,
  getTranslationKey,
  getTranslations,
  groupBilingualPosts,
  isGiscusConfigured,
  isListedPost,
  seriesPartTitle,
  slugifyTag,
  tagHref,
  toBlogPostSummary,
  type BlogPostSummary,
} from '../packages/blog/lib.ts'
import {
  buildLanes,
  renderLane,
  renderLanes,
  renderPost,
  renderSeries,
} from '../packages/blog/render.ts'
import { rehypeLinksNewTab, rehypeMermaidPre } from '../packages/blog/rehype.ts'
import { rssResponse, rssXml } from '../packages/blog/rss.ts'
import { minimapOpenSound } from '../packages/blog/sound.ts'

const post = (
  id: string,
  pubDate: string,
  extra: Partial<BlogPostSummary> = {},
): BlogPostSummary => ({
  id,
  title: id,
  description: `About ${id}`,
  href: `/blog/${id}/`,
  pubDate,
  tags: [],
  readingTime: 1,
  ...extra,
})

const seriesRef = (part: number, description?: string) => ({
  slug: 'ds',
  title: 'Design system',
  part,
  description,
})

const samplePosts: BlogPostSummary[] = [
  post('a', '2026-10-01T00:00:00.000Z', { tags: ['CSS', 'Design'] }),
  post('b', '2026-09-01T00:00:00.000Z', {
    tags: ['css', 'Tokens'],
    series: seriesRef(2),
    heroImage: '/img/b.png',
    heroAlt: 'Part 2 cover',
  }),
  post('c', '2026-08-01T00:00:00.000Z', {
    tags: ['Design'],
    series: seriesRef(1, 'A practical guide to design systems.'),
  }),
]

// --- lib.ts ---

test('isListedPost respects draft flag and dev mode', () => {
  assert.equal(isListedPost({ data: { draft: false } }, false), true)
  assert.equal(isListedPost({ data: { draft: true } }, false), false)
  assert.equal(isListedPost({ data: { draft: true } }, true), true)
  assert.equal(isListedPost({ data: { draft: false, hidden: true } }, false), false)
  assert.equal(isListedPost({ data: { draft: false, hidden: true } }, true), false)
  assert.equal(isListedPost({ data: { draft: true, hidden: true } }, true), false)
  // Default second argument reads import.meta.env?.DEV (undefined in Node -> false).
  assert.equal(isListedPost({ data: { draft: true } }), false)
  assert.equal(isListedPost({ data: { draft: false } }), true)
})

test('slugifyTag and tagHref normalize tags and handle symbol-only inputs', () => {
  assert.equal(slugifyTag('  Design Systems! '), 'design-systems')
  assert.deepEqual(['C', 'C#', 'C++', 'Café', '日本語'].map(slugifyTag), [
    'c',
    'c-sharp',
    'c-plus-plus',
    'cafe',
    '日本語',
  ])
  assert.equal(slugifyTag('!!!'), encodeURIComponent('!!!'))
  assert.equal(tagHref('Design Systems'), '/blog/tags/design-systems/')
  assert.equal(tagHref('C++'), '/blog/tags/c-plus-plus/')
})

test('getReadingTime handles empty input, markdown syntax, code blocks, and long text', () => {
  assert.equal(getReadingTime(undefined), 1)
  assert.equal(getReadingTime(''), 1)
  assert.equal(getReadingTime('```\n' + 'word '.repeat(5000) + '\n```'), 1)
  assert.equal(
    getReadingTime(
      '### Title `inline` ![alt](img.png) [link](https://x.dev) **bold** ~~del~~ > quote',
    ),
    1,
  )
  assert.equal(getReadingTime('word '.repeat(401)), 3)
  assert.equal(getReadingTime('   ---   '), 1)
})

test('toBlogPostSummary maps full and minimal entries', () => {
  const full = toBlogPostSummary({
    id: 'hello',
    body: 'word '.repeat(250),
    data: {
      title: 'Hello',
      description: 'World',
      pubDate: new Date('2026-05-01T12:00:00.000Z'),
      updatedDate: new Date('2026-05-02T12:00:00.000Z'),
      tags: ['AWS'],
      heroImage: '/hero.png',
      heroAlt: 'Hero',
      series: { slug: 's', title: 'S', part: 1, description: 'Desc' },
    },
  })
  assert.equal(full.href, '/blog/hello/')
  assert.equal(full.readingTime, 2)
  assert.equal(full.updatedDate, '2026-05-02T12:00:00.000Z')
  assert.equal(full.heroImage, '/hero.png')
  assert.equal(full.series?.slug, 's')

  const minimal = toBlogPostSummary({
    id: 'min',
    data: {
      title: 'Min',
      description: 'Desc',
      pubDate: new Date('2026-05-01T00:00:00.000Z'),
      tags: [],
    },
  })
  assert.equal(minimal.updatedDate, undefined)
  assert.equal(minimal.readingTime, 1)
  assert.equal(minimal.series, undefined)
})

test('getAllTags merges slugs and sorts by count then label', () => {
  assert.deepEqual(
    getAllTags(samplePosts).map((t) => [t.tag, t.count]),
    [
      ['CSS', 2],
      ['Design', 2],
      ['Tokens', 1],
    ],
  )
})

test('filterPosts filters by tag name, tag slug, search text, and combinations', () => {
  assert.equal(filterPosts(samplePosts, {}).length, 3)
  assert.deepEqual(
    filterPosts(samplePosts, { tag: 'design' }).map((p) => p.id),
    ['a', 'c'],
  )
  assert.deepEqual(
    filterPosts(samplePosts, { tag: 'CSS' }).map((p) => p.id),
    ['a', 'b'],
  )
  assert.deepEqual(
    filterPosts(samplePosts, { search: 'DESIGN SYSTEM' }).map((p) => p.id),
    ['b', 'c'],
  )
  assert.deepEqual(
    filterPosts(samplePosts, { search: 'practical guide' }).map((p) => p.id),
    ['c'],
  )
  assert.deepEqual(
    filterPosts(samplePosts, { tag: 'css', search: 'system' }).map((p) => p.id),
    ['b'],
  )
  assert.deepEqual(filterPosts(samplePosts, { search: 'nomatch' }), [])
})

test('buildSeriesFromPosts and buildSeriesCatalog handle parts, tags, and fallbacks', () => {
  const s = buildSeriesFromPosts([samplePosts[1], samplePosts[2]])
  assert.equal(s.slug, 'ds')
  assert.equal(s.title, 'Design system')
  assert.equal(s.description, 'A practical guide to design systems.')
  assert.deepEqual(
    s.posts.map((p) => p.id),
    ['c', 'b'],
  )
  assert.equal(s.heroImage, '/img/b.png')
  assert.equal(s.heroAlt, 'Part 2 cover')
  assert.deepEqual(s.tags, ['Design', 'css', 'Tokens'])
  assert.equal(s.readingTime, 2)

  // Duplicate case-insensitive tag across parts + missing series description
  const noDesc = buildSeriesFromPosts([
    post('p1', '2026-01-01T00:00:00.000Z', {
      tags: ['Go'],
      series: { slug: 'go', title: 'Go Guide', part: 1 },
    }),
    post('p2', '2026-02-01T00:00:00.000Z', {
      tags: ['go', 'CLI'],
      series: { slug: 'go', title: 'Go Guide', part: 2 },
    }),
  ])
  assert.equal(noDesc.description, 'About p1')
  assert.deepEqual(noDesc.tags, ['Go', 'CLI'])

  // Empty array fallback
  const emptySeries = buildSeriesFromPosts([])
  assert.equal(emptySeries.slug, 'series')
  assert.equal(emptySeries.title, 'Series')
  assert.equal(emptySeries.description, '')
  assert.equal(emptySeries.href, '/blog/')
  assert.equal(emptySeries.totalParts, 0)

  // Posts without series property inside buildSeriesFromPosts
  const noRef = buildSeriesFromPosts([
    post('u1', '2026-01-01T00:00:00.000Z'),
    post('u2', '2026-02-01T00:00:00.000Z'),
  ])
  assert.equal(noRef.slug, 'series')
  assert.equal(noRef.title, 'u1')

  // Multiple series sorted newest first
  const catalog = buildSeriesCatalog([
    ...samplePosts,
    post('newer', '2026-12-01T00:00:00.000Z', {
      series: { slug: 'cloud', title: 'Cloud', part: 1 },
    }),
  ])
  assert.deepEqual(
    catalog.map((c) => c.slug),
    ['cloud', 'ds'],
  )
})

test('clubPosts and getSeriesForPost resolve catalog entries', () => {
  const catalog = buildSeriesCatalog(samplePosts)
  const items = clubPosts(samplePosts, catalog)
  assert.deepEqual(
    items.map((i) => i.type),
    ['post', 'series'],
  )
  assert.deepEqual(
    clubPosts(samplePosts).map((i) => i.type),
    ['post', 'series'],
  )

  const partial = clubPosts([samplePosts[1]], catalog)
  assert.equal(partial[0].type, 'series')
  if (partial[0].type === 'series') {
    assert.equal(partial[0].series.totalParts, 2)
    assert.equal(partial[0].series.description, 'A practical guide to design systems.')
  }

  assert.equal(getSeriesForPost(samplePosts[0], catalog), undefined)
  assert.equal(getSeriesForPost(samplePosts[1], catalog)?.slug, 'ds')
  assert.equal(getSeriesForPost(samplePosts[1], []), undefined)
})

test('seriesPartTitle strips series prefix and preserves fallback title', () => {
  assert.equal(seriesPartTitle(samplePosts[0]), 'a')
  assert.equal(
    seriesPartTitle(
      post('x', '2026-01-01T00:00:00.000Z', {
        title: 'Design system, part 2: Components',
        series: seriesRef(2),
      }),
    ),
    'Components',
  )
  assert.equal(
    seriesPartTitle(
      post('y', '2026-01-01T00:00:00.000Z', {
        title: 'Design system part 3 - Tokens',
        series: { slug: 'ds', title: 'Design system', part: undefined as unknown as number },
      }),
    ),
    'Tokens',
  )
  assert.equal(
    seriesPartTitle(
      post('z', '2026-01-01T00:00:00.000Z', {
        title: 'Design system',
        series: seriesRef(1),
      }),
    ),
    'Design system',
  )
})

test('getFeaturedJournal handles empty, standalone, and series posts', () => {
  assert.equal(getFeaturedJournal([]), undefined)

  const standaloneFeatured = getFeaturedJournal(samplePosts)
  assert.equal(standaloneFeatured?.title, 'a')
  assert.equal(standaloneFeatured?.isSeries, undefined)

  const seriesLatest = getFeaturedJournal([
    post('s1', '2026-08-01T00:00:00.000Z', {
      series: { slug: 'ds', title: 'Design system', part: 1, description: 'Full guide' },
    }),
    post('s2', '2026-11-01T00:00:00.000Z', {
      series: { slug: 'ds', title: 'Design system', part: 2 },
    }),
  ])
  assert.equal(seriesLatest?.isSeries, true)
  assert.equal(seriesLatest?.title, 'Design system')
  assert.equal(seriesLatest?.description, 'Full guide')
  assert.deepEqual(seriesLatest?.tags, ['ds', '2 parts'])

  const seriesEmptyDesc = getFeaturedJournal([
    post('e1', '2026-11-01T00:00:00.000Z', {
      description: '',
      series: { slug: 'empty', title: 'Empty', part: 1, description: '' },
    }),
  ])
  assert.equal(seriesEmptyDesc?.description, '')
})

test('lane builders group and sort by label, date, and series', () => {
  const labelLanes = buildLabelLanes(samplePosts)
  assert.deepEqual(
    labelLanes.map((l) => [l.key, l.count, l.kind]),
    [
      ['css', 2, 'tag'],
      ['design', 2, 'tag'],
      ['tokens', 1, 'tag'],
    ],
  )

  const dateLanes = buildDateLanes([
    ...samplePosts,
    post('d', '2026-10-15T00:00:00.000Z'),
  ])
  assert.deepEqual(
    dateLanes.map((l) => [l.key, l.count, l.kind]),
    [
      ['2026-10', 2, 'date'],
      ['2026-09', 1, 'date'],
      ['2026-08', 1, 'date'],
    ],
  )

  const seriesLanes = buildSeriesLanes(samplePosts)
  assert.deepEqual(
    seriesLanes.map((l) => [l.kind, l.posts.map((p) => p.id)]),
    [
      ['series', ['c', 'b']],
      ['standalone', ['a']],
    ],
  )

  const onlySeries = buildSeriesLanes([samplePosts[1], samplePosts[2]])
  assert.equal(onlySeries.length, 1)
  assert.equal(onlySeries[0].kind, 'series')
})

test('formatPostDate, formatReadingTime, and formatPartIndex format consistently', () => {
  assert.equal(formatPostDate('2026-10-01T00:00:00.000Z'), 'Oct 1, 2026')
  assert.equal(formatReadingTime(4), '4 min read')
  assert.equal(formatReadingTime(4, 'vi'), '4 phút đọc')
  assert.match(formatPostDate('2026-10-01T00:00:00.000Z', 'vi'), /2026/)
  assert.equal(formatPartIndex(1), '01')
  assert.equal(formatPartIndex(12, 3), '012')
})

test('getTranslationKey, getTranslations, groupBilingualPosts, and lang filter handle EN/VI pairs', () => {
  const bilingualPosts: BlogPostSummary[] = [
    post('welcome', '2026-10-20T00:00:00.000Z', {
      lang: 'en',
      translationKey: 'welcome',
      title: 'Welcome',
    }),
    post('welcome-vi', '2026-10-20T00:00:00.000Z', {
      lang: 'vi',
      translationKey: 'welcome',
      title: 'Chào mừng',
    }),
    post('writing-en', '2026-10-12T00:00:00.000Z', {
      lang: 'en',
      translationKey: 'writing',
      title: 'Writing',
    }),
    post('writing-vi', '2026-10-12T00:00:00.000Z', {
      lang: 'vi',
      translationKey: 'writing',
      title: 'Viết bài',
    }),
    post('solo-en', '2026-09-28T00:00:00.000Z', {
      title: 'Mermaid',
    }),
  ]

  assert.equal(getTranslationKey(bilingualPosts[0]), 'welcome')
  assert.equal(getTranslationKey(bilingualPosts[4]), 'solo-en')
  assert.equal(
    getTranslationKey({ id: 'fallback', translationKey: '   ' }),
    'fallback',
  )

  const linked = getTranslations(bilingualPosts[0], bilingualPosts)
  assert.equal(linked.en?.id, 'welcome')
  assert.equal(linked.vi?.id, 'welcome-vi')

  const unlinked = getTranslations(bilingualPosts[4], bilingualPosts)
  assert.equal(unlinked.en?.id, 'solo-en')
  assert.equal(unlinked.vi, undefined)

  const grouped = groupBilingualPosts(bilingualPosts)
  assert.equal(grouped.length, 3)
  assert.deepEqual(
    grouped.map((g) => [g.key, g.availableLangs]),
    [
      ['welcome', ['en', 'vi']],
      ['writing', ['en', 'vi']],
      ['solo-en', ['en']],
    ],
  )
  assert.equal(groupBilingualPosts(bilingualPosts, 2).length, 2)

  assert.deepEqual(
    filterPosts(bilingualPosts, { lang: 'vi' }).map((p) => p.id),
    ['welcome-vi', 'writing-vi'],
  )
  assert.deepEqual(
    filterPosts(bilingualPosts, { lang: 'en' }).map((p) => p.id),
    ['welcome', 'writing-en', 'solo-en'],
  )
  assert.equal(filterPosts(bilingualPosts, { lang: 'all' }).length, 5)
})

test('isGiscusConfigured validates required fields and rejects blanks', () => {
  assert.equal(isGiscusConfigured(undefined), false)
  assert.equal(isGiscusConfigured({}), false)
  assert.equal(
    isGiscusConfigured({
      repo: 'owner/repo',
      repoId: '',
      category: 'General',
      categoryId: 'DIC_123',
    }),
    false,
  )
  assert.equal(
    isGiscusConfigured({
      repo: 'owner/repo',
      repoId: 'R_123',
      category: 'General',
      categoryId: '   ',
    }),
    false,
  )
  assert.equal(
    isGiscusConfigured({
      repo: 'owner/repo',
      repoId: 'R_123',
      category: 'General',
      categoryId: 'DIC_123',
    }),
    true,
  )
})

// --- rehype.ts ---

test('rehypeMermaidPre transforms mermaid blocks from data attributes and classes', () => {
  const makePre = (
    props: Record<string, unknown> | undefined,
    children: Record<string, unknown>[] | undefined,
  ) => ({
    type: 'element',
    tagName: 'pre',
    properties: props,
    children,
  })

  const tree = {
    type: 'root',
    children: [
      {
        type: 'element',
        tagName: 'div',
        children: [
          makePre(
            { 'data-language': 'mermaid' },
            [{ type: 'text', value: '\ngraph TD\nA-->B\n' }],
          ),
          makePre(
            { dataLanguage: 'mermaid' },
            [
              {
                type: 'element',
                tagName: 'code',
                children: [
                  { type: 'text', value: 'sequenceDiagram' },
                  { type: 'text' },
                ],
              },
            ],
          ),
          makePre(
            { className: 'mermaid other' },
            [{ type: 'text', value: 'flowchart LR' }],
          ),
          makePre(
            {},
            [
              {
                type: 'element',
                tagName: 'code',
                properties: { className: ['language-mermaid'] },
                children: [{ type: 'text', value: 'stateDiagram-v2' }],
              },
            ],
          ),
          makePre(
            { className: 123 },
            [
              {
                type: 'element',
                tagName: 'code',
                properties: { className: ['language-ts'] },
                children: [{ type: 'text', value: 'const x = 1' }],
              },
            ],
          ),
          makePre(undefined, undefined),
          {
            type: 'element',
            tagName: 'code',
            properties: { className: ['language-mermaid'] },
          },
        ],
      },
    ],
  }

  rehypeMermaidPre()(tree)
  const nodes = tree.children[0].children as any[]
  for (let i = 0; i < 4; i++) {
    assert.equal(nodes[i].tagName, 'figure')
    assert.deepEqual(nodes[i].properties.className, ['mermaid-figure'])
    assert.equal(nodes[i].children[0].tagName, 'pre')
  }
  assert.equal(nodes[0].children[0].properties.dataSource, 'graph TD\nA-->B')
  assert.equal(nodes[1].children[0].properties.dataSource, 'sequenceDiagram')
  assert.equal(nodes[2].children[0].properties.dataSource, 'flowchart LR')
  assert.equal(nodes[3].children[0].properties.dataSource, 'stateDiagram-v2')
  // Non-mermaid pre stays unchanged
  assert.equal(nodes[4].tagName, 'pre')
  assert.equal(nodes[5].tagName, 'pre')
})

test('rehypeLinksNewTab handles array, string, and missing rel attributes', () => {
  const tree = {
    type: 'root',
    children: [
      {
        type: 'element',
        tagName: 'a',
        properties: { href: 'HTTPS://x.dev', rel: ['me'] },
        children: [],
      },
      {
        type: 'element',
        tagName: 'a',
        properties: { href: 'http://y.dev', rel: 'author noopener' },
        children: [],
      },
      {
        type: 'element',
        tagName: 'a',
        properties: { href: 'https://z.dev' },
        children: [],
      },
      {
        type: 'element',
        tagName: 'a',
        properties: { href: '/blog/' },
        children: [],
      },
      {
        type: 'element',
        tagName: 'a',
        properties: {},
        children: [],
      },
      {
        type: 'element',
        tagName: 'span',
        properties: { href: 'https://ignored.dev' },
      },
    ],
  }

  rehypeLinksNewTab()(tree)
  const [arrRel, strRel, noRel, local, noHref, span] = tree.children as any[]
  assert.equal(arrRel.properties.target, '_blank')
  assert.deepEqual(arrRel.properties.rel, ['me', 'noopener', 'noreferrer'])
  assert.equal(strRel.properties.target, '_blank')
  assert.deepEqual(strRel.properties.rel, ['author', 'noopener', 'noreferrer'])
  assert.equal(noRel.properties.target, '_blank')
  assert.deepEqual(noRel.properties.rel, ['noopener', 'noreferrer'])
  assert.equal(local.properties.target, undefined)
  assert.equal(noHref.properties.target, undefined)
  assert.equal(span.properties.target, undefined)
})

// --- render.ts ---

test('buildLanes switches between series, category, and date views', () => {
  assert.equal(
    buildLanes(samplePosts, { view: 'series', search: '' })[0].kind,
    'series',
  )
  assert.equal(
    buildLanes(samplePosts, { view: 'category', search: '' })[0].kind,
    'tag',
  )
  assert.equal(
    buildLanes(samplePosts, { view: 'date', search: '' })[0].kind,
    'date',
  )
})

test('renderPost renders compact, list, and grid layouts with escaping and covers', () => {
  const xssPost = post('x', '2026-01-01T00:00:00.000Z', {
    title: '<img src=x onerror=alert(1)>',
    tags: ['AWS'],
    updatedDate: '2026-01-05T00:00:00.000Z',
  })
  const listHtml = renderPost(xssPost, 'list')
  assert.ok(!listHtml.includes('<img src=x'))
  assert.ok(listHtml.includes('&#60;img'))
  assert.ok(listHtml.includes('Updated Jan 5, 2026'))
  assert.ok(listHtml.includes('/blog/tags/aws/'))

  const plainList = renderPost(
    post('p', '2026-01-01T00:00:00.000Z', {
      updatedDate: '2026-01-01T00:00:00.000Z',
    }),
    'list',
  )
  assert.ok(!plainList.includes('Updated '))

  const compactHtml = renderPost(xssPost, 'compact')
  assert.ok(compactHtml.includes('grid-cols-[6.5rem_minmax(0,1fr)]'))
  assert.ok(compactHtml.includes('&#60;img'))

  const gridWithHero = renderPost(
    post('h', '2026-01-01T00:00:00.000Z', {
      heroImage: '/cover.png',
      heroAlt: 'Cover alt',
      tags: ['Cloud'],
    }),
    'grid',
  )
  assert.ok(gridWithHero.includes('src="/cover.png"'))
  assert.ok(gridWithHero.includes('alt="Cover alt"'))

  const gridHeroNoAlt = renderPost(
    post('h2', '2026-01-01T00:00:00.000Z', { heroImage: '/cover2.png' }),
    'grid',
  )
  assert.ok(gridHeroNoAlt.includes('alt=""'))

  const gridMonogram = renderPost(
    post('m', '2026-01-01T00:00:00.000Z', { tags: ['java'] }),
    'grid',
  )
  assert.ok(gridMonogram.includes('>J</span>'))

  const gridNoTag = renderPost(post('nt', '2026-01-01T00:00:00.000Z'), 'grid')
  assert.ok(gridNoTag.includes('>▸</span>'))
})

test('renderSeries covers all layouts, headers, counts, and missing part numbers', () => {
  const catalog = buildSeriesCatalog(samplePosts)
  const fullSeries = catalog[0]
  const partialSeries = { ...fullSeries, totalParts: 4, description: '' }
  const singlePart = {
    ...fullSeries,
    totalParts: 1,
    posts: [{ ...fullSeries.posts[0], series: undefined }],
  }

  for (const layout of ['list', 'grid', 'compact'] as const) {
    const withHeader = renderSeries(fullSeries, layout, false)
    assert.ok(withHeader.includes('2 parts'))
    assert.ok(withHeader.includes(fullSeries.title))

    const withoutHeader = renderSeries(partialSeries, layout, true)
    assert.ok(!withoutHeader.includes('<h3'))

    const partialHeader = renderSeries(partialSeries, layout, false)
    assert.ok(partialHeader.includes('2 of 4 parts'))

    const singleHeader = renderSeries(singlePart, layout, false)
    assert.ok(singleHeader.includes('1 part'))
    assert.ok(singleHeader.includes('>00</span>'))
  }
})

test('renderLane and renderLanes handle empty state and mixed layouts', () => {
  const catalog = buildSeriesCatalog(samplePosts)
  assert.match(
    renderLanes(
      buildLanes(samplePosts, { view: 'date', search: 'zzz' }),
      'list',
      catalog,
    ),
    /No posts match these filters\./,
  )

  const seriesLanes = buildLanes(samplePosts, { view: 'series', search: '' })
  const listOut = renderLanes(seriesLanes, 'list', catalog)
  assert.ok(listOut.includes('A practical guide to design systems.'))

  const gridOut = renderLanes(seriesLanes, 'grid', catalog)
  assert.ok(gridOut.includes('grid-cols-1 gap-3 sm:grid-cols-2'))

  const compactOut = renderLane(seriesLanes[0], 'compact', catalog)
  assert.ok(!compactOut.includes('A practical guide to design systems.'))
  assert.ok(compactOut.includes('py-4'))
})

// --- rss.ts ---

test('rssXml escapes XML, resolves URLs, and includes optional author', () => {
  const xml = rssXml({
    title: 'A & B',
    description: '<desc>',
    site: 'https://example.com',
    items: [
      {
        title: 'Tom "&" Jerry\'s',
        description: 'd',
        link: '/blog/x/',
        pubDate: new Date('2026-01-02T00:00:00Z'),
        author: 'Anh <Dev>',
      },
      {
        title: 'No author',
        description: 'd2',
        link: 'https://other.dev/post/',
        pubDate: new Date('2026-01-03T00:00:00Z'),
      },
    ],
  })
  assert.ok(xml.includes('<title>A &amp; B</title>'))
  assert.ok(xml.includes('Tom &quot;&amp;&quot; Jerry&apos;s'))
  assert.ok(xml.includes('<link>https://example.com/blog/x/</link>'))
  assert.ok(xml.includes('<dc:creator>Anh &lt;Dev&gt;</dc:creator>'))
  assert.ok(xml.includes('<link>https://other.dev/post/</link>'))
})

test('rssResponse returns application/xml response with RSS body', async () => {
  const res = rssResponse({
    title: 'Feed',
    description: 'Desc',
    site: new URL('https://example.com'),
    items: [],
  })
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('Content-Type'), 'application/xml; charset=utf-8')
  const body = await res.text()
  assert.ok(body.includes('<rss version="2.0"'))
})

// --- sound.ts ---

test('minimapOpenSound is a valid base64 MP3 data URI', () => {
  assert.ok(minimapOpenSound.startsWith('data:audio/mpeg;base64,'))
  const decoded = atob(minimapOpenSound.split(',')[1])
  assert.ok(decoded.length > 0)
})
