import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `testuser${suffix}`,
  email: `test${suffix}@example.com`,
  password: 'password123',
})

test.describe('Signup', () => {
  test('redirects unauthenticated user to login', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login/)
  })

  test('renders signup form', async ({ page }) => {
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: 'Join Konnect' })).toBeVisible()
    await expect(page.getByLabel('Username')).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible()
  })

  test('successfully creates an account and redirects to home', async ({ page }) => {
    const user = uniqueUser('1a')
    await page.goto('/signup')
    await page.getByLabel('Username').fill(user.username)
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()
  })

  test('shows error for duplicate email', async ({ page }) => {
    const user = uniqueUser('1b')
    // Create the user first
    await page.goto('/signup')
    await page.getByLabel('Username').fill(user.username)
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')

    // Try to create another user with the same email
    await page.goto('/signup')
    await page.getByLabel('Username').fill(`${user.username}2`)
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/error=/)
    await expect(page.getByText(/Email already in use/)).toBeVisible()
  })

  test('shows error for short username', async ({ page }) => {
    await page.goto('/signup')
    await page.getByLabel('Username').fill('ab')
    await page.getByLabel('Email').fill('short-username@example.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/error=/)
  })

  test('shows error for short password', async ({ page }) => {
    await page.goto('/signup')
    await page.getByLabel('Username').fill('validuser1x')
    await page.getByLabel('Email').fill('short-pw@example.com')
    await page.getByLabel('Password').fill('abc')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/error=/)
  })

  test('links to login page', async ({ page }) => {
    await page.goto('/signup')
    await page.getByRole('link', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/\/login/)
  })
})
