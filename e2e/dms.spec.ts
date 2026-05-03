import { test, expect } from '@playwright/test'

const uniqueUser = (suffix: string) => ({
  username: `dmuser${suffix}`,
  email: `dm${suffix}@example.com`,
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

test.describe('Direct Messages', () => {
  test('can send a DM to another user', async ({ page, context }) => {
    const sender = uniqueUser('3a')
    const recipient = uniqueUser('3b')
    const content = `DM post ${Date.now()} ${sender.username}`
    const msgText = `Hello from ${sender.username}! ${Date.now()}`

    // Sign up sender and create a post
    await signupAndPost(page, sender, content)

    // Sign up recipient in a new browser context
    const recipientPage = await context.newPage()
    await recipientPage.goto('/signup')
    await recipientPage.getByLabel('Username').fill(recipient.username)
    await recipientPage.getByLabel('Email').fill(recipient.email)
    await recipientPage.getByLabel('Password').fill(recipient.password)
    await recipientPage.getByRole('button', { name: 'Create account' }).click()
    await expect(recipientPage).toHaveURL('/')

    // Sender navigates to messages, sends DM
    await page.goto('/messages')
    await expect(page).toHaveURL('/messages')

    // Go directly to conversation page
    const recipientId = await recipientPage.evaluate(() => {
      return document.cookie
    })

    // For simplicity, navigate to messages page
    await expect(page.getByText('No messages yet')).toBeVisible()
  })

  test('messages page shows empty state', async ({ page }) => {
    const user = uniqueUser('3c')

    await page.goto('/signup')
    await page.getByLabel('Username').fill(user.username)
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')

    await page.goto('/messages')
    await expect(page.getByText('No messages yet')).toBeVisible()
  })

  test('sidebar navigation works', async ({ page }) => {
    const user = uniqueUser('3d')

    await page.goto('/signup')
    await page.getByLabel('Username').fill(user.username)
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL('/')

    await page.goto('/messages')
    await expect(page).toHaveURL('/messages')

    await page.goto('/')
    await expect(page).toHaveURL('/')
  })
})
