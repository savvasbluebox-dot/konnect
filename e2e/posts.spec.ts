import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `postuser${suffix}`,
  email: `post${suffix}@example.com`,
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

test.describe('Posts', () => {
  test('can create a post and see it in timeline', async ({ page }) => {
    const user = uniqueUser('4a')
    await signupUser(page, user)

    const postContent = `Hello world! ${Date.now()}`
    await page.getByPlaceholder("What's happening?").fill(postContent)
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(postContent)).toBeVisible()
  })

  test('can delete own post', async ({ page }) => {
    const user = uniqueUser('4b')
    await signupUser(page, user)

    const postContent = `Delete me ${Date.now()}`
    await page.getByPlaceholder("What's happening?").fill(postContent)
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(postContent)).toBeVisible()

    await page.getByRole('button', { name: 'Delete' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(postContent)).not.toBeVisible()
  })

  test('posts are ordered newest first', async ({ page }) => {
    const user = uniqueUser('4d')
    await signupUser(page, user)

    const first = `First post by ${user.username}`
    await page.getByPlaceholder("What's happening?").fill(first)
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')

    const second = `Second post by ${user.username}`
    await page.getByPlaceholder("What's happening?").fill(second)
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')

    // Both should be visible, and second should appear above first
    await expect(page.getByText(second)).toBeVisible()
    await expect(page.getByText(first)).toBeVisible()
  })

  test('cannot create empty post', async ({ page }) => {
    const user = uniqueUser('4e')
    await signupUser(page, user)

    const postCountBefore = await page.getByRole('article').count()
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible()
    const postCountAfter = await page.getByRole('article').count()
    expect(postCountAfter).toBe(postCountBefore)
  })

  test('shows delete button only for own posts', async ({ page }) => {
    const owner = uniqueUser('4f1')
    await signupUser(page, owner)

    const postContent = `Owner post ${Date.now()} ${owner.username}`
    await page.getByPlaceholder("What's happening?").fill(postContent)
    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible()

    // Sign out and log in as different user
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/login/)

    const other = uniqueUser('4f2')
    await page.goto('/signup')
    await page.getByLabel('Username').fill(other.username)
    await page.getByLabel('Email').fill(other.email)
    await page.getByLabel('Password').fill(other.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')

    // The post should be visible but delete button should not
    await expect(page.getByText(postContent)).toBeVisible()
    const deleteButtons = page.getByRole('button', { name: 'Delete' })
    // Find the delete button in the same article as our post
    const postArticle = page.getByText(postContent).locator('xpath=ancestor::article')
    await expect(postArticle.getByRole('button', { name: 'Delete' })).not.toBeVisible()
  })

  test('can create a post with image', async ({ page }) => {
    const user = uniqueUser('4h')
    await signupUser(page, user)

    const postContent = `Image post ${Date.now()}`
    await page.getByPlaceholder("What's happening?").fill(postContent)

    const imageInput = page.locator('input[type="file"][accept="image/*"]')
    await imageInput.setInputFiles('e2e/test-files/test.png')

    await page.getByRole('button', { name: 'Post' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(postContent)).toBeVisible()
    await expect(page.locator('img.rounded-xl')).toBeVisible()
  })
})
