import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `signoutuser${suffix}`,
  email: `signout${suffix}@example.com`,
  password: 'password123',
})

test.describe('Signout', () => {
  test('user can sign out and is redirected to login', async ({ page }) => {
    const user = uniqueUser('3a')
    await page.goto('/signup')
    await page.getByLabel('Username').fill(user.username)
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/login/)
  })
})
