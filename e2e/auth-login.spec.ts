import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `loginuser${suffix}`,
  email: `login${suffix}@example.com`,
  password: 'password123',
})

async function createUser(page: import('@playwright/test').Page, user: { username: string; email: string; password: string }) {
  await page.goto('/signup')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL('/')
}

test.describe('Login', () => {
  test('renders login form', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
  })

  test('successfully logs in with valid credentials', async ({ page }) => {
    const user = uniqueUser('2a')
    await createUser(page, user)

    // Sign out first
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/login/)

    // Now log in
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()
  })

  test('shows error for wrong password', async ({ page }) => {
    const user = uniqueUser('2b')
    await createUser(page, user)

    // Sign out
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/login/)

    // Try wrong password
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill('wrongpassword')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/error=/)
    await expect(page.getByText(/Incorrect password/)).toBeVisible()
  })

  test('shows error for non-existent email', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('nobody123@example.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/error=/)
    await expect(page.getByText(/No account with that email/)).toBeVisible()
  })

  test('links to signup page', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('link', { name: 'Sign up' }).click()
    await expect(page).toHaveURL(/\/signup/)
  })
})
