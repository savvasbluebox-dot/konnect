import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `replyuser${suffix}`,
  email: `reply${suffix}@example.com`,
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
}

test.describe('Replies', () => {
  test('can reply to a post', async ({ page }) => {
    const user = uniqueUser('2a')
    const content = `Replyable post ${Date.now()} ${user.username}`
    const replyText = `Reply from ${user.username} ${Date.now()}`
    await signupAndPost(page, user, content)

    const firstPost = page.getByRole('article').first()
    await firstPost.getByPlaceholder('Reply...').fill(replyText)
    await firstPost.getByRole('button', { name: 'Reply' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(replyText)).toBeVisible({ timeout: 10000 })
  })

  test('reply persists after redirect', async ({ page }) => {
    const user = uniqueUser('2b')
    const content = `Persistent reply post ${Date.now()} ${user.username}`
    const replyText = `Persistent reply ${Date.now()}`
    await signupAndPost(page, user, content)

    const firstPost = page.getByRole('article').first()
    await firstPost.getByPlaceholder('Reply...').fill(replyText)
    await firstPost.getByRole('button', { name: 'Reply' }).click()
    await expect(page).toHaveURL('/')
    await page.waitForTimeout(500)

    await page.reload()
    await expect(page.getByPlaceholder("What's happening?")).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(content)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(replyText)).toBeVisible({ timeout: 15000 })
  })

  test('can delete own reply', async ({ page }) => {
    const user = uniqueUser('2c')
    const content = `Deletable reply post ${Date.now()} ${user.username}`
    const replyText = `Deletable reply ${Date.now()}`
    await signupAndPost(page, user, content)

    const firstPost = page.getByRole('article').first()
    await firstPost.getByPlaceholder('Reply...').fill(replyText)
    await firstPost.getByRole('button', { name: 'Reply' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(replyText)).toBeVisible()

    await page.getByText('Delete').first().click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(replyText)).not.toBeVisible()
  })

  test('multiple replies to same post', async ({ page }) => {
    const user = uniqueUser('2d')
    const content = `Multi reply post ${Date.now()} ${user.username}`
    const reply1 = `First reply ${Date.now()}`
    const reply2 = `Second reply ${Date.now()}`
    await signupAndPost(page, user, content)

    const firstPost = page.getByRole('article').first()
    await firstPost.getByPlaceholder('Reply...').fill(reply1)
    await firstPost.getByRole('button', { name: 'Reply' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(reply1)).toBeVisible()

    const firstPost2 = page.getByRole('article').first()
    await firstPost2.getByPlaceholder('Reply...').fill(reply2)
    await firstPost2.getByRole('button', { name: 'Reply' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(reply2)).toBeVisible({ timeout: 10000 })
    await expect(page.getByText(reply1)).toBeVisible({ timeout: 10000 })
  })

  test('replies visible to other users', async ({ page }) => {
    const poster = uniqueUser('2e1')
    const reader = uniqueUser('2e2')
    const content = `Shared reply post ${Date.now()} ${poster.username}`
    const replyText = `Shared reply ${Date.now()}`
    await signupAndPost(page, poster, content)

    const firstPost = page.getByRole('article').first()
    await firstPost.getByPlaceholder('Reply...').fill(replyText)
    await firstPost.getByRole('button', { name: 'Reply' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(replyText)).toBeVisible()

    await page.getByRole('button', { name: 'Log out' }).click()

    await page.goto('/signup')
    await page.getByLabel('Username').fill(reader.username)
    await page.getByLabel('Email').fill(reader.email)
    await page.getByLabel('Password').fill(reader.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText(content)).toBeVisible()
    await expect(page.getByText(replyText)).toBeVisible()
  })
})
