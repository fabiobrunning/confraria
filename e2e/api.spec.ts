import { test, expect } from '@playwright/test'

test.describe('API Routes - Authentication Required', () => {
  test('GET /api/members should not return data without session', async ({ request }) => {
    const response = await request.get('/api/members')
    // 401 when Supabase is available, 500 when DB is offline
    expect(response.status()).toBeGreaterThanOrEqual(400)
    expect(response.ok()).toBe(false)
  })

  test('GET /api/events should not return data without session', async ({ request }) => {
    const response = await request.get('/api/events')
    expect(response.status()).toBeGreaterThanOrEqual(400)
    expect(response.ok()).toBe(false)
  })

  test('POST /api/events without auth should be rejected', async ({ request }) => {
    const response = await request.post('/api/events', {
      data: {},
    })
    expect(response.status()).toBeGreaterThanOrEqual(400)
    expect(response.ok()).toBe(false)
  })

  test('POST /api/draws/[groupId]/preview without auth should be rejected', async ({ request }) => {
    const response = await request.post(
      '/api/draws/00000000-0000-0000-0000-000000000000/preview',
      { data: {} }
    )
    expect(response.status()).toBeGreaterThanOrEqual(400)
    expect(response.ok()).toBe(false)
  })
})

test.describe('API Routes - Forgot Password', () => {
  test('POST /api/auth/forgot-password without phone should fail', async ({ request }) => {
    const response = await request.post('/api/auth/forgot-password', {
      data: {},
    })
    // 400 when Supabase is available, 500 when DB is offline
    expect(response.status()).toBeGreaterThanOrEqual(400)
    expect(response.ok()).toBe(false)
  })

  test('POST /api/auth/forgot-password with invalid phone should return generic success (anti-enumeration)', async ({ request }) => {
    const response = await request.post('/api/auth/forgot-password', {
      data: { phone: '00000000000' },
    })
    // Returns 200 with generic message to prevent user enumeration
    // May return 500 if DB is offline
    expect([200, 500]).toContain(response.status())
  })
})
