import { getPublicData } from '@/lib/server/data'
import { renderPage } from '@/site/render'

/** The same page as "/", opened in English. */
export async function GET() {
  return new Response(renderPage(await getPublicData(), 'en'), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
