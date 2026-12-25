import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'
import { projects } from '../src/data/projects.js'

let server, browser, url
const channel = process.env.TEST_BROWSER || 'chromium'
const engines = { chromium, firefox, webkit, chrome: chromium, msedge: chromium }

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  url = server.resolvedUrls.local[0]
  browser = await engines[channel].launch({
    channel: ['chrome', 'msedge'].includes(channel) ? channel : undefined,
  })
})

after(async () => {
  await browser?.close()
  await server?.close()
})

async function openPage(t, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  // Exercise the fallback, and never allow test data to leave the browser.
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...args)
    }
  })
  await page.route('**/*', route => {
    if (route.request().url().startsWith(url)) return route.continue()
    return route.abort()
  })
  await page.goto(url)
  await page.locator('#home').waitFor()
  return page
}

for (const [width, height] of [[320, 568], [1280, 800]]) {
  test('navigation, dialogs and skills at ' + width, async t => {
    const page = await openPage(t, width, height)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width < 721) {
      await page.click('#menu')
      await page.keyboard.press('Escape')
      assert.equal(await page.getAttribute('#menu', 'aria-expanded'), 'false')
      await page.click('#menu')
    }
    await page.click('nav a[href="#projects"]')
    await page.waitForURL('**/#projects')
    for (const [index, project] of projects.entries()) {
      const trigger = page.locator('.work .link').nth(index)
      await trigger.click()
      const dialog = page.getByRole('dialog')
      await dialog.getByText(project.name, { exact: true }).click()
      assert.equal(await page.locator('#root').evaluate(el => el.inert), true)
      const links = dialog.getByRole('link')
      assert.deepEqual(await links.evaluateAll(list => list.map(el => el.getAttribute('href'))),
        [project.githubUrl, project.liveUrl].filter(Boolean))
      for (const link of await links.all()) await link.click({ trial: true })
      await dialog.getByRole('button').focus()
      await page.keyboard.press('Shift+Tab')
      assert.ok(await dialog.locator('button, a').last().evaluate(el => el === document.activeElement))
      await page.keyboard.press('Tab')
      if (index % 2) await page.keyboard.press('Escape')
      else await dialog.getByRole('button').click()
      await dialog.waitFor({ state: 'detached' })
      assert.ok(await trigger.evaluate(el => el === document.activeElement && !el.closest('[inert]')))
    }
    await page.locator('.art').first().click()
    await page.getByRole('dialog').click({ position: { x: 4, y: 4 } })
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await page.getByRole('button', { name: 'Python', exact: true }).click()
    assert.equal(await page.textContent('.skill h3'), 'Python')
    await page.click('.overview')
    assert.equal(await page.getAttribute('.overview', 'aria-pressed'), 'true')
    await page.locator('summary').first().click()
    assert.equal(await page.locator('details[open]').count(), 1)
    await page.click('footer a[href="#home"]')
    await page.waitForURL('**/#home')
  })
}

test('invalid input, simulated rejection and successful retry', async t => {
  const page = await openPage(t, 390, 844)
  let attempts = 0
  await page.route('https://api.web3forms.com/submit', route => {
    attempts++
    return route.fulfill({ json: { success: attempts === 2, message: 'internal error' } })
  })
  await page.click('form button')
  assert.equal(await page.locator('form small').count(), 3)
  await page.fill('[name=name]', 'QA')
  await page.fill('[name=email]', 'qa@example..com')
  await page.fill('[name=message]', 'Test only')
  await page.click('form button')
  assert.equal(attempts, 0)
  await page.fill('[name=email]', 'qa@example.com')
  await page.click('form button')
  const alert = await page.getByRole('alert').textContent()
  assert.ok(!alert.includes('internal error'))
  assert.equal(await page.inputValue('textarea'), 'Test only')
  if (!attempts) {
    assert.match(alert, /temporarily unavailable/)
    return
  }
  await page.click('form button')
  await page.getByRole('status').waitFor()
  assert.equal(attempts, 2)
  assert.equal(await page.inputValue('textarea'), '')
})
