import { getPublicData } from '@/lib/server/data'
import { renderPage } from '@/site/render'

/** The public page. Built once and served from Vercel's cache until the owner saves a change. */
export async function GET() {
  return new Response(renderPage(await getPublicData()), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
