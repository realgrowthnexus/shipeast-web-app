import { buildLlmsText } from '@/lib/llms'

/** `/llms.txt` for AI answer engines (docs/seo/PLAN.md §6). */
export async function GET() {
  return new Response(await buildLlmsText({ full: false }), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
