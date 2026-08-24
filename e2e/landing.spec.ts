import { test, expect } from '@playwright/test'

test.describe('Landing Page', () => {
  test('should load with correct title and hero heading', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Confraria/)
    await expect(page.locator('h1')).toContainText('CONFRARIA')
  })

  test('should explain the confraria and consortium model', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('PESSOAS COM VISÃO')).toBeVisible()
    await expect(page.getByText('Indicação')).toBeVisible()
    await expect(page.getByText('Consórcios entre membros')).toBeVisible()
    await expect(page.getByText('Exemplo Jet Ski')).toBeVisible()
  })

  test('should expose member login and WhatsApp inquiry actions', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await expect(page.getByText('Área de Membro')).toBeVisible()

    const inquiryLink = page.getByRole('link', { name: /Quero conhecer/i }).first()
    await expect(inquiryLink).toBeVisible()
    await expect(inquiryLink).toHaveAttribute('href', /wa\.me/)
  })

  test('should open login modal from the page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Sou membro/i }).click()
    await expect(page.getByRole('heading', { name: 'Área de Membro' })).toBeVisible()
    await expect(page.getByPlaceholder('(00) 00000-0000')).toBeVisible()
  })
})

test.describe('Landing Page — vitrine de empresas', () => {
  test('should list confraria companies on the public home', async ({ page }) => {
    await page.goto('/')
    const showcase = page.locator('section#empresas')
    await expect(showcase).toBeVisible()
    await expect(showcase.getByText('Empresas da Confraria Pedra Branca')).toBeVisible()

    // A seção só renderiza com dados; vazia significa API quebrada.
    const entries = showcase.locator('a, div.flex.items-center')
    expect(await entries.count()).toBeGreaterThan(0)
  })

  test('company links point to a usable instagram url', async ({ page }) => {
    await page.goto('/')
    const firstLink = page.locator('section#empresas a').first()
    await expect(firstLink).toHaveAttribute('href', /^https:\/\/instagram\.com\/[^@]/)
  })
})
