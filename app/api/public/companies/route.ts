import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import type { Database } from '@/lib/supabase/types'

/**
 * GET /api/public/companies — sem autenticação, alimenta a vitrine da home.
 *
 * Duas correções em relação à versão anterior:
 *
 * 1. Selecionava `website`, coluna que não existe em `companies`. O erro caía
 *    num catch mudo que devolvia [] com status 200, então a vitrine ficou
 *    vazia em produção sem nunca acusar falha.
 * 2. Usava o client de sessão (`lib/supabase/server`), que lê cookies. Isso
 *    força renderização dinâmica e anula o Cache-Control declarado abaixo.
 *    Aqui o client é anônimo e sem cookies — a leitura é pública e passa
 *    pelas policies de RLS da tabela.
 */
export const revalidate = 300

export async function GET() {
  try {
    const supabase = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    )

    const { data, error } = await supabase
      .from('companies')
      .select('id, name, instagram')
      .order('name', { ascending: true })

    if (error) throw error

    return NextResponse.json(data ?? [], {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    })
  } catch (error) {
    // Não derruba a home, mas deixa rastro — o silêncio foi o bug anterior.
    console.error('[public/companies] falha ao listar empresas:', error)
    return NextResponse.json([], { status: 200 })
  }
}
