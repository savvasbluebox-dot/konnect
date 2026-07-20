import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `likeuser${suffix}`,
  email: `like${suffix}@example.com`,
  password: 'password123',
})

async function signupUser(page: import('@playwright/test').Page, user: { username: string; email: string; password: string }) {
  await page.goto('/signup')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByPlaceholder("What's happening?")).toBeVisible()
}

test.describe('Likes', () => {
  test('can like and unlike a post', async ({ page }) => {
    const user = uniqueUser('5a')
    await signupUser(page, user)

    const postContent = `Likeable post ${Date.now()}`
    await page.getByPlaceholder("What's happening?").fill(postContent)
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(postContent)).toBeVisible()

    const likeBtn = page.getByRole('article').first().getByRole('button', { name: /like/i }).first()
    await likeBtn.click()
    await expect(page).toHaveURL('/')

    const unlikeBtn = page.getByRole('article').first().getByRole('button', { name: /like/i }).first()
    await unlikeBtn.click()
    await expect(page).toHaveURL('/')
  })
})
