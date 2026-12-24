import type { APIRoute } from 'astro'
import { withBase } from '../../packages/ui/url.ts'

export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase('/sitemap-index.xml'), site)}\n`,
  )
