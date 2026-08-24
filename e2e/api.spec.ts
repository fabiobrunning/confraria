import { test, expect } from '@playwright/test'

/**
 * Testes de contrato das rotas de API.
 *
 * As asserções são exatas de propósito. Uma versão anterior aceitava
 * `status >= 400`, o que passava também com 500 — ou seja, passava com o
 * banco fora do ar. O projeto Supabase ficou pausado por 16 dias em
 * agosto/2026 e esta suíte teria seguido verde o tempo todo.
 */

test.describe('API — rotas que exigem sessão respondem 401', () => {
  const unauthenticatedGets = ['/api/members', '/api/events']

  for (const route of unauthenticatedGets) {
    test(`GET ${route} sem sessão retorna 401`, async ({ request }) => {
      const response = await request.get(route)
      expect(response.status()).toBe(401)
    })
  }

  test('POST /api/events sem sessão retorna 401', async ({ request }) => {
    const response = await request.post('/api/events', { data: {} })
    expect(response.status()).toBe(401)
  })

  test('POST /api/members sem sessão retorna 401 (criação de membro)', async ({ request }) => {
    const response = await request.post('/api/members', { data: {} })
    expect(response.status()).toBe(401)
  })

  test('POST /api/draws/[groupId]/preview sem sessão retorna 401', async ({ request }) => {
    const response = await request.post(
      '/api/draws/00000000-0000-0000-0000-000000000000/preview',
      { data: {} }
    )
    expect(response.status()).toBe(401)
  })

  test('POST /api/draws/[groupId]/commit sem sessão retorna 401', async ({ request }) => {
    const response = await request.post(
      '/api/draws/00000000-0000-0000-0000-000000000000/commit',
      { data: {} }
    )
    expect(response.status()).toBe(401)
  })
})

test.describe('API — módulos aposentados não respondem', () => {
  // Guarda de regressão: estas rotas foram removidas na Story 5.1.
  // Se voltarem a responder, algum merge as ressuscitou sem decisão.
  const retiredRoutes = [
    '/api/companies',
    '/api/prospects',
    '/api/business-transactions',
    '/api/pre-register',
    '/api/dashboard/stats',
  ]

  for (const route of retiredRoutes) {
    test(`GET ${route} não existe mais (404)`, async ({ request }) => {
      const response = await request.get(route)
      expect(response.status()).toBe(404)
    })
  }
})

test.describe('API — recuperação de senha', () => {
  test('POST /api/auth/forgot-password sem telefone retorna 400', async ({ request }) => {
    const response = await request.post('/api/auth/forgot-password', { data: {} })
    expect(response.status()).toBe(400)
  })

  test('POST /api/auth/forgot-password com telefone inexistente retorna 200 genérico', async ({ request }) => {
    // Anti-enumeração: a resposta não pode revelar se o telefone existe.
    const response = await request.post('/api/auth/forgot-password', {
      data: { phone: '00000000000' },
    })
    expect(response.status()).toBe(200)
  })
})

test.describe('API — vitrine pública de empresas', () => {
  test('GET /api/public/companies responde 200 sem sessão', async ({ request }) => {
    const response = await request.get('/api/public/companies')
    expect(response.status()).toBe(200)
  })

  test('GET /api/public/companies devolve empresas de verdade', async ({ request }) => {
    // Guarda contra a falha silenciosa original: a rota selecionava uma coluna
    // inexistente (`website`), o catch devolvia [] com status 200 e a vitrine
    // ficava vazia em produção sem ninguém perceber. Lista vazia = regressão.
    const response = await request.get('/api/public/companies')
    const body = await response.json()

    expect(Array.isArray(body)).toBe(true)
    expect(body.length).toBeGreaterThan(0)
    expect(body[0]).toHaveProperty('name')
    expect(body[0]).toHaveProperty('instagram')
  })

  test('GET /api/public/companies não vaza dado sensível', async ({ request }) => {
    // A vitrine é pública: só nome e Instagram. CNPJ, telefone, e-mail e
    // endereço das empresas não podem sair por aqui.
    const response = await request.get('/api/public/companies')
    const body = await response.json()
    const leaked = ['cnpj', 'phone', 'email', 'address', 'address_street', 'postal_code']

    for (const company of body) {
      for (const field of leaked) {
        expect(company).not.toHaveProperty(field)
      }
    }
  })
})
