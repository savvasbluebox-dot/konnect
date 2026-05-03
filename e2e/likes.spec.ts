import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `likeuser${suffix}`,
  email: `like${suffix}@example.com`,
  password: 'password123',
})

async function signupAndPost(page: import('@playwright/test').Page, user: { username: string; email: string; password: string }, content: string) {
  await page.goto('/signup')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

  await page.getByPlaceholder("What's happening?").fill(content)
  await page.getByRole('button', { name: 'Post' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByText(content)).toBeVisible()
  return content
}

test.describe('Likes', () => {
  test('can like a post', async ({ page }) => {
    const user = uniqueUser('5a')
    const content = `Likeable post ${Date.now()} ${user.username}`
    await signupAndPost(page, user, content)

    const postArticle = page.getByRole('article').filter({ hasText: content })
    const likeButton = postArticle.getByRole('button', { name: '0' })
    await likeButton.click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

    const likedButton = postArticle.getByRole('button', { name: /\d+/ })
    await expect(likedButton).toBeVisible()
  })

  test('can unlike a post', async ({ page }) => {
    const user = uniqueUser('5b')
    const content = `Toggleable post ${Date.now()} ${user.username}`
    await signupAndPost(page, user, content)

    const postArticle = page.getByRole('article').filter({ hasText: content })
    const likeButton = postArticle.getByRole('button', { name: /\d+/ })
    await likeButton.click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

    const likedButton = postArticle.getByRole('button', { name: /\d+/ })
    await likedButton.click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

    const zeroButton = postArticle.getByRole('button', { name: '0' })
    await expect(zeroButton).toBeVisible()
  })

  test('like persists after redirect', async ({ page }) => {
    const user = uniqueUser('5c')
    const content = `Persistent post ${Date.now()} ${user.username}`
    await signupAndPost(page, user, content)

    const postArticle = page.getByRole('article').filter({ hasText: content })
    const likeButton = postArticle.getByRole('button', { name: /\d+/ })
    await likeButton.click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

    await page.reload()
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()

    const likedButton = postArticle.getByRole('button', { name: /\d+/ })
    await expect(likedButton).toBeVisible()
  })
})
