#!/usr/bin/env node
/**
 * Empacota a apresentação do grupo exclusivo para /holding (acesso livre).
 *
 * Gera app/holding/content.ts com o HTML em base64 (só para evitar problemas
 * de escape no bundle; não é proteção). Atualizar a página = rodar de novo e publicar.
 *
 * Uso:
 *   node scripts/holding-build.mjs <arquivo.html>
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const [, , input] = process.argv
if (!input) {
  console.error('Uso: node scripts/holding-build.mjs <arquivo.html>')
  process.exit(1)
}

try {
  const payload = readFileSync(resolve(input)).toString('base64')
  const out = resolve('app/holding/content.ts')
  writeFileSync(
    out,
    '// Gerado por scripts/holding-build.mjs. HTML em base64. Não editar à mão.\n' +
      `export const HOLDING_CONTENT = '${payload}'\n`,
  )
  console.log(`OK: ${out} (${(payload.length / 1024).toFixed(0)} KB)`)
} catch (error) {
  console.error('Falha ao empacotar a apresentação:', error.message)
  process.exit(1)
}
