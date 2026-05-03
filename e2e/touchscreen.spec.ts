import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `touch${suffix}${Date.now()}`,
  email: `touch${suffix}${Date.now()}@example.com`,
  password: 'password123',
})

async function signupUser(page: import('@playwright/test').Page, user: { username: string; email: string; password: string }) {
  await page.goto('/signup')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Create account' }).tap()
  await expect(page).toHaveURL('/')
  await expect(page.getByPlaceholder("What's happening?")).toBeVisible()
}

test.describe('Touchscreen', () => {
  test('can create post with tap', async ({ page }) => {
    const user = uniqueUser('p1')
    await signupUser(page, user)

    const postContent = `Touch post ${Date.now()}`
    await page.getByPlaceholder("What's happening?").fill(postContent)
    await page.getByRole('button', { name: 'Post' }).tap()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(postContent)).toBeVisible()
  })

  test('can log out with tap', async ({ page }) => {
    const user = uniqueUser('o1')
    await signupUser(page, user)
    await page.getByRole('button', { name: 'Log out' }).tap()
    await expect(page).toHaveURL('/login')
  })
})