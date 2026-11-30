import { NextResponse } from 'next/server'
import { HOLDING_CONTENT } from './content'

/**
 * /holding — apresentação do grupo exclusivo, acesso livre por link.
 *
 * - Fora de buscadores (X-Robots-Tag): só abre quem recebe o link.
 * - Atualizar: `node scripts/holding-build.mjs <arquivo.html>` e publicar.
 */

export const dynamic = 'force-static'

const HTML = Buffer.from(HOLDING_CONTENT, 'base64').toString('utf8')

export function GET() {
  return new NextResponse(HTML, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Referrer-Policy': 'no-referrer',
    },
  })
}
