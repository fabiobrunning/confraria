#!/usr/bin/env node
/**
 * Criptografa a apresentação do grupo exclusivo para /holding.
 *
 * O repositório é PÚBLICO: o HTML nunca entra no git em texto aberto.
 * Este script gera app/holding/content.ts com o conteúdo cifrado em
 * AES-256-GCM. A chave fica apenas na variável de ambiente
 * HOLDING_CONTENT_KEY (local e no Netlify), nunca no repositório.
 *
 * Uso:
 *   HOLDING_CONTENT_KEY=<base64 de 32 bytes> node scripts/holding-encrypt.mjs <arquivo.html>
 *
 * Gerar uma chave nova:
 *   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
 */
import { createCipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const [, , input] = process.argv
const keyB64 = process.env.HOLDING_CONTENT_KEY

if (!input || !keyB64) {
  console.error('Uso: HOLDING_CONTENT_KEY=<chave> node scripts/holding-encrypt.mjs <arquivo.html>')
  process.exit(1)
}

const key = Buffer.from(keyB64, 'base64')
if (key.length !== 32) {
  console.error('HOLDING_CONTENT_KEY precisa ser base64 de exatamente 32 bytes.')
  process.exit(1)
}

try {
  const html = readFileSync(resolve(input))
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const data = Buffer.concat([cipher.update(html), cipher.final()])
  const payload = Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64')

  const out = resolve('app/holding/content.ts')
  writeFileSync(
    out,
    '// Gerado por scripts/holding-encrypt.mjs. Conteúdo cifrado (AES-256-GCM). Não editar à mão.\n' +
      `export const HOLDING_CONTENT = '${payload}'\n`,
  )
  console.log(`OK: ${out} (${(payload.length / 1024).toFixed(0)} KB cifrados)`)
} catch (error) {
  console.error('Falha ao criptografar a apresentação:', error.message)
  process.exit(1)
}
