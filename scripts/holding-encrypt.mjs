#!/usr/bin/env node
/**
 * Criptografa a apresentação do grupo exclusivo para /holding.
 *
 * O repositório é PÚBLICO: o HTML nunca entra no git em texto aberto.
 * A chave AES-256-GCM é derivada do próprio CÓDIGO DE ACESSO via scrypt
 * (custo alto de propósito). Sem o código, o conteúdo não abre, e não há
 * nenhuma variável de ambiente para configurar no servidor.
 *
 * Trocar o código = rodar este script de novo com o código novo e publicar.
 *
 * Uso:
 *   HOLDING_ACCESS_CODE=<código> node scripts/holding-encrypt.mjs <arquivo.html>
 *
 * Os parâmetros do scrypt precisam ser os mesmos de app/holding/route.ts.
 */
import { createCipheriv, randomBytes, scryptSync } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

const [, , input] = process.argv
const code = process.env.HOLDING_ACCESS_CODE?.trim().toUpperCase()

if (!input || !code) {
  console.error('Uso: HOLDING_ACCESS_CODE=<código> node scripts/holding-encrypt.mjs <arquivo.html>')
  process.exit(1)
}
if (code.length < 12) {
  console.error('Código curto demais: use pelo menos 12 caracteres.')
  process.exit(1)
}

try {
  const html = readFileSync(resolve(input))
  const salt = randomBytes(16)
  const key = scryptSync(code, salt, 32, SCRYPT)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const data = Buffer.concat([cipher.update(html), cipher.final()])
  const payload = Buffer.concat([salt, iv, cipher.getAuthTag(), data]).toString('base64')

  const out = resolve('app/holding/content.ts')
  writeFileSync(
    out,
    '// Gerado por scripts/holding-encrypt.mjs. Conteúdo cifrado (scrypt + AES-256-GCM). Não editar à mão.\n' +
      `export const HOLDING_CONTENT = '${payload}'\n`,
  )
  console.log(`OK: ${out} (${(payload.length / 1024).toFixed(0)} KB cifrados)`)
} catch (error) {
  console.error('Falha ao criptografar a apresentação:', error.message)
  process.exit(1)
}
