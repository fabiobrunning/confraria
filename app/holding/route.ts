import { createDecipheriv, createHmac, timingSafeEqual } from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { HOLDING_CONTENT } from './content'

/**
 * /holding — apresentação privada do grupo exclusivo, protegida por código de acesso.
 *
 * - O conteúdo vive cifrado em ./content.ts (o repositório é público).
 * - HOLDING_CONTENT_KEY decifra o conteúdo; HOLDING_ACCESS_CODE é o código entregue
 *   individualmente a cada convidado. Ambos existem só nas variáveis de ambiente.
 * - Trocar HOLDING_ACCESS_CODE invalida todos os acessos já liberados.
 * - Fora de buscadores (X-Robots-Tag) e sem cache compartilhado.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const COOKIE = 'holding_acesso'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 dias

const BASE_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
}

function readConfig() {
  const code = process.env.HOLDING_ACCESS_CODE?.trim()
  const key = process.env.HOLDING_CONTENT_KEY?.trim()
  if (!code || !key) return null
  return { code: normalize(code), key }
}

function normalize(value: string) {
  return value.trim().toUpperCase()
}

function accessToken(code: string, key: string) {
  return createHmac('sha256', key).update(`holding:${code}`).digest('hex')
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB)
}

let cached: { key: string; html: string } | null = null

function decryptContent(key: string) {
  if (cached?.key === key) return cached.html
  const buf = Buffer.from(HOLDING_CONTENT, 'base64')
  const decipher = createDecipheriv('aes-256-gcm', Buffer.from(key, 'base64'), buf.subarray(0, 12))
  decipher.setAuthTag(buf.subarray(12, 28))
  const html = Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8')
  cached = { key, html }
  return html
}

function gatePage(message?: string, status = 200) {
  const error = message ? `<p class="err" role="alert">${message}</p>` : ''
  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Grupo Exclusivo · Confraria Pedra Branca</title>
<style>
@font-face{font-family:'Archive';src:url('/fonts/Archive.otf') format('opentype');font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;display:grid;place-items:center;padding:24px;color:#f5f5f5;font-family:Inter,system-ui,-apple-system,sans-serif;
background:radial-gradient(at 40% 15%,rgba(189,169,112,.10) 0,transparent 50%),radial-gradient(ellipse at top,#1f1f1f 0%,#0d0d0d 55%,#000 100%)}
.card{width:100%;max-width:420px;background:rgba(38,38,38,.75);border:1px solid #2c2c2e;border-radius:16px;padding:36px 32px;box-shadow:0 20px 40px -12px rgba(0,0,0,.6)}
img{height:34px;margin-bottom:28px}
.eyebrow{font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:#bda970;margin-bottom:10px}
h1{font-family:'Archive',Inter,sans-serif;font-weight:400;font-size:34px;line-height:1;text-transform:uppercase;margin-bottom:12px}
p{font-size:14px;line-height:1.5;color:#d4c9b8}
label{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#a29d93;margin:24px 0 8px}
input{width:100%;background:#1d1d20;border:1px solid #3e4044;border-radius:12px;color:#f5f5f5;padding:14px;font:600 16px Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}
input:focus{outline:none;border-color:#bda970;box-shadow:0 0 0 3px rgba(189,169,112,.2)}
button{width:100%;margin-top:14px;background:#bda970;color:#111;border:0;border-radius:12px;padding:14px;font:700 14px Inter,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer}
button:hover{background:#cdb98a}
button:focus-visible{outline:2px solid #c1adf0;outline-offset:2px}
.err{margin-top:14px;color:#f0bebe;font-size:13px}
small{display:block;margin-top:22px;font-size:11px;color:#77736b;line-height:1.5}
</style></head><body>
<main class="card">
<img src="/logo_confraria_br.png" alt="Confraria Pedra Branca">
<div class="eyebrow">Grupo exclusivo · Convite individual</div>
<h1>Holding Imobiliária</h1>
<p>Esta apresentação é privada. Digite o código de acesso que você recebeu junto com o convite.</p>
<form method="post" action="/holding">
<label for="code">Código de acesso</label>
<input id="code" name="code" type="text" autocomplete="off" autocapitalize="characters" required autofocus>
<button type="submit">Abrir apresentação</button>
${error}
</form>
<small>Material privado de uso individual. Não constitui oferta pública de investimento.</small>
</main></body></html>`
  return new NextResponse(html, { status, headers: BASE_HEADERS })
}

export async function GET(request: NextRequest) {
  const config = readConfig()
  if (!config) return gatePage('Página temporariamente indisponível.', 503)

  const cookie = request.cookies.get(COOKIE)?.value
  if (!cookie || !safeEqual(cookie, accessToken(config.code, config.key))) {
    return gatePage()
  }

  try {
    return new NextResponse(decryptContent(config.key), { headers: BASE_HEADERS })
  } catch (error) {
    console.error('Error in holding GET (decrypt):', error)
    return gatePage('Página temporariamente indisponível.', 503)
  }
}

export async function POST(request: NextRequest) {
  const config = readConfig()
  if (!config) return gatePage('Página temporariamente indisponível.', 503)

  let typed = ''
  try {
    const form = await request.formData()
    typed = normalize(String(form.get('code') ?? ''))
  } catch {
    return gatePage('Não foi possível ler o código. Tente de novo.', 400)
  }

  if (!typed || !safeEqual(typed, config.code)) {
    // Atraso fixo para encarecer tentativas em sequência.
    await new Promise((resolve) => setTimeout(resolve, 800))
    return gatePage('Código inválido.', 401)
  }

  const response = NextResponse.redirect(new URL('/holding', request.url), 303)
  response.cookies.set(COOKIE, accessToken(config.code, config.key), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/holding',
    maxAge: MAX_AGE,
  })
  return response
}
