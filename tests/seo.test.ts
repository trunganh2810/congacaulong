import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blogPostingJsonLd, siteJsonLd } from '../packages/seo/jsonld.ts'
import {
  escapeXml,
  OG_HEIGHT,
  OG_WIDTH,
  ogImageUrl,
  ogPathFor,
  ogSvg,
  renderOgPng,
  wrapLines,
} from '../packages/seo/og.ts'
import { formatTitle } from '../packages/seo/title.ts'

test('formatTitle formats missing, plain, and already-qualified titles', () => {
  assert.equal(formatTitle(undefined, 'My Site'), 'My Site')
  assert.equal(formatTitle('', 'My Site'), 'My Site')
  assert.equal(formatTitle('About', 'My Site'), 'About | My Site')
  assert.equal(formatTitle('About | My Site', 'My Site'), 'About | My Site')
})

test('siteJsonLd builds WebSite and Person graph with default and custom language', () => {
  const defaultGraph = siteJsonLd({
    site: 'https://example.com/',
    name: 'Example',
    description: 'Portfolio',
    person: { name: 'Dev', jobTitle: 'Engineer', sameAs: ['https://github.com/dev'] },
  })
  assert.equal(defaultGraph['@context'], 'https://schema.org')
  assert.equal(defaultGraph['@graph'][0].url, 'https://example.com/')
  assert.equal(defaultGraph['@graph'][0].inLanguage, 'en')
  assert.equal(defaultGraph['@graph'][1]['@id'], 'https://example.com/#person')

  const customGraph = siteJsonLd({
    site: new URL('https://example.org'),
    name: 'Site',
    description: 'Desc',
    lang: 'vi',
    person: { name: 'Anh' },
  })
  assert.equal(customGraph['@graph'][0].inLanguage, 'vi')
  assert.equal(customGraph['@graph'][1].url, 'https://example.org/')
})

test('blogPostingJsonLd builds article schema with and without image', () => {
  const published = new Date('2026-01-01T00:00:00.000Z')
  const modified = new Date('2026-01-02T00:00:00.000Z')
  const withImage = blogPostingJsonLd({
    site: new URL('https://example.com/'),
    title: 'Post',
    description: 'Summary',
    url: 'https://example.com/blog/post/',
    datePublished: published,
    dateModified: modified,
    author: 'Anh',
    image: 'https://example.com/og/blog/post.png',
  })
  assert.equal(withImage['@type'], 'BlogPosting')
  assert.equal(withImage.datePublished, published.toISOString())
  assert.equal(withImage.dateModified, modified.toISOString())
  assert.equal(withImage.image, 'https://example.com/og/blog/post.png')
  assert.equal(withImage.publisher['@id'], 'https://example.com/#person')

  const withoutImage = blogPostingJsonLd({
    site: 'https://example.com',
    title: 'Post 2',
    description: 'Summary 2',
    url: 'https://example.com/blog/post-2/',
    datePublished: published,
    dateModified: modified,
    author: 'Anh',
  })
  assert.equal(withoutImage.image, undefined)
})

test('ogPathFor, ogImageUrl, and escapeXml format share image paths and text', () => {
  assert.equal(ogPathFor('/'), 'home')
  assert.equal(ogPathFor('/blog/x/'), 'blog/x')
  assert.equal(ogPathFor('///a/b///'), 'a/b')
  assert.equal(
    ogImageUrl('https://example.com', 'blog/hello world'),
    'https://example.com/og/blog/hello%20world.png',
  )
  assert.equal(
    escapeXml(`<tag attr="1" alt='2'>&`),
    '&lt;tag attr=&quot;1&quot; alt=&apos;2&apos;&gt;&amp;',
  )
})

test('wrapLines handles empty input, fitting text, wrapping, and ellipsis truncation', () => {
  assert.deepEqual(wrapLines('   ', 10, 2), [])
  assert.deepEqual(wrapLines('short line', 20, 2), ['short line'])
  assert.deepEqual(wrapLines('one two three four', 9, 3), [
    'one two',
    'three',
    'four',
  ])
  const truncated = wrapLines('aaaa bbbb cccc dddd eeee', 9, 2)
  assert.equal(truncated.length, 2)
  assert.ok(truncated[1].endsWith('…'))

  const longSingle = wrapLines('supercalifragilistic next', 10, 1)
  assert.equal(longSingle.length, 1)
  assert.ok(longSingle[0].endsWith('…'))
})

test('ogSvg renders valid SVG with default/custom colors and escaped content', () => {
  const svg = ogSvg(
    {
      path: 'home',
      title: 'Hello & <World>',
      description: 'Testing "quotes" and \'apostrophes\'',
      eyebrow: 'portfolio',
    },
    {
      monogram: 'A&T',
      host: 'example.com',
      colors: { primary: 'hsl(10, 80%, 50%)' },
    },
  )
  assert.ok(svg.includes(`width="${OG_WIDTH}"`))
  assert.ok(svg.includes(`height="${OG_HEIGHT}"`))
  assert.ok(svg.includes('PORTFOLIO'))
  assert.ok(svg.includes('Hello &amp; &lt;World&gt;'))
  assert.ok(svg.includes('A&amp;T'))
  assert.ok(svg.includes('hsl(10, 80%, 50%)'))
  assert.ok(svg.includes('example.com'))
})

test('renderOgPng produces a valid PNG buffer', async () => {
  const png = await renderOgPng(
    {
      path: 'home',
      title: 'Anh Le Trung',
      description: 'Senior Software Engineer',
      eyebrow: 'Home',
    },
    { monogram: 'ALT', host: 'example.com' },
  )
  assert.ok(Buffer.isBuffer(png))
  assert.ok(png.length > 100)
  // PNG magic header: 89 50 4E 47 0D 0A 1A 0A
  assert.deepEqual(
    [...png.subarray(0, 8)],
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  )
})
