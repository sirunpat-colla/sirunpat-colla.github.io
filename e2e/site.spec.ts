import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const DESKTOP = { width: 1280, height: 900 }
const PHONE = { width: 360, height: 740 }

for (const [name, size] of [
  ['desktop', DESKTOP],
  ['phone', PHONE],
] as const) {
  test(`axe finds no serious or critical violations on ${name}`, async ({ page }) => {
    // Reduced motion shows the final state at once; axe would otherwise read
    // half-faded text mid-entrance and report false contrast failures.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(size)
    await page.goto('/')
    const results = await new AxeBuilder({ page }).analyze()
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
}

test('phone: page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await page.goto('/')
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('phone: long unbroken text (a long URL or identifier) does not push the page wider', async ({
  page,
}) => {
  await page.setViewportSize(PHONE)
  await page.goto('/')
  await page.evaluate(() => {
    // Chromium breaks real Thai words on its own, so use an unbreakable run of
    // characters, the case that actually overflows.
    const long = 'ทดสอบ' + 'x'.repeat(220)
    document
      .querySelectorAll('.hero-intro, .project-featured p, .project-row p, .activity p, .cert-list li, .skill-name')
      .forEach((el) => {
        el.textContent = long
      })
  })
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('every request stays on the same origin', async ({ page }) => {
  const foreign: string[] = []
  page.on('request', (req) => {
    if (new URL(req.url()).origin !== 'http://localhost:4173') foreign.push(req.url())
  })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(foreign).toEqual([])
})

test('desktop: the Index opens a skill with the keyboard only', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  const target = page.getByRole('button', { name: '1: where Docker + Docker Compose was used' })
  let reached = false
  for (let i = 0; i < 120 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await target.evaluate((el) => el === document.activeElement)
  }
  expect(reached, 'Tab should reach the Docker count button').toBe(true)
  await page.keyboard.press('Enter')
  await expect(target).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#skill-panel-docker')).toContainText('SignLearn')
})

test('phone: Index is shown and the Graph switch is hidden', async ({ page }) => {
  await page.setViewportSize(PHONE)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Graph', exact: true })).toBeHidden()
  await expect(page.getByRole('heading', { level: 3, name: 'DevOps' })).toBeVisible()
})

test('desktop: the Graph view works with the keyboard only', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.getByRole('button', { name: 'Graph', exact: true }).click()
  const target = page.getByRole('button', { name: 'SignLearn' })
  let reached = false
  for (let i = 0; i < 160 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await target.evaluate((el) => el === document.activeElement)
  }
  expect(reached, 'Tab should reach the SignLearn button').toBe(true)
  await page.keyboard.press('Enter')
  await expect(target).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('path[data-source="signlearn"][data-skill="docker"]')).toHaveAttribute(
    'data-active',
    'true',
  )
})

test('reduced motion: no transition or animation and no smooth scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const moving = await page.evaluate(() => {
    const out: string[] = []
    for (const el of document.querySelectorAll('*')) {
      const s = getComputedStyle(el)
      if (s.transitionDuration.split(',').some((d) => d.trim() !== '0s')) out.push(el.tagName)
      if (s.animationDuration.split(',').some((d) => d.trim() !== '0s')) out.push(el.tagName)
    }
    return { moving: out, scroll: getComputedStyle(document.documentElement).scrollBehavior }
  })
  expect(moving.moving).toEqual([])
  expect(moving.scroll).toBe('auto')
})

test('every photo loads: no broken image and no waiting box is left', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await expect(page.getByText('Photo coming soon')).toHaveCount(0)
  await expect(page.getByRole('img', { name: 'Screenshot of SignLearn' })).toBeVisible()
  const broken = await page.evaluate(
    () => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
  )
  expect(broken).toBe(0)
})

test('the portrait photo loads and shows in the hero', async ({ page }) => {
  await page.goto('/')
  const portrait = page.getByRole('img', { name: 'Photo of Fin' })
  await expect(portrait).toBeVisible()
  const natural = await portrait.evaluate((i: HTMLImageElement) => i.naturalWidth)
  expect(natural).toBeGreaterThan(0)
})

test('the portrait has softly rounded corners, not hard ones', async ({ page }) => {
  await page.goto('/')
  const radius = await page
    .getByRole('img', { name: 'Photo of Fin' })
    .evaluate((i) => parseFloat(getComputedStyle(i).borderTopLeftRadius))
  expect(radius).toBeGreaterThanOrEqual(16)
})

test('the SignLearn screenshot has soft corners like the portrait, keeps its own proportions and is inside the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const shot = page.getByRole('img', { name: 'Screenshot of SignLearn' })
  await shot.scrollIntoViewIfNeeded()
  const m = await shot.evaluate((i: HTMLImageElement) => {
    const r = i.getBoundingClientRect()
    return {
      radius: parseFloat(getComputedStyle(i).borderTopLeftRadius),
      drawn: r.width / r.height,
      natural: i.naturalWidth / i.naturalHeight,
      width: r.width,
      naturalWidth: i.naturalWidth,
      inside: r.right <= document.documentElement.clientWidth,
    }
  })
  expect(m.radius).toBeGreaterThanOrEqual(16)
  expect(Math.abs(m.drawn - m.natural)).toBeLessThan(0.02)
  expect(m.width).toBeLessThanOrEqual(m.naturalWidth)
  expect(m.inside).toBe(true)
})

test('SignLearn text wraps around the screenshot: beside it while a line would touch it, full width below it', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 })
  await page.goto('/')
  const shot = page.getByRole('img', { name: 'Screenshot of SignLearn' })
  await shot.scrollIntoViewIfNeeded()
  const m = await shot.evaluate((i: HTMLImageElement) => {
    const img = i.getBoundingClientRect()
    const p = i.closest('article')!.querySelector('.project-featured-text p')!
    const range = document.createRange()
    range.selectNodeContents(p)
    const lines = [...range.getClientRects()].filter((r) => r.width > 2)
    const overlaps = lines.filter(
      (r) => r.left < img.right - 1 && r.right > img.left + 1 && r.top < img.bottom - 1 && r.bottom > img.top + 1,
    )
    const below = lines.filter((r) => r.top >= img.bottom - 1)
    const widest = Math.max(...lines.map((r) => r.right)) - Math.min(...lines.map((r) => r.left))
    return { overlaps: overlaps.length, below: below.length, belowRight: Math.max(0, ...below.map((r) => r.right)), imgLeft: img.left, widest }
  })
  expect(m.overlaps).toBe(0)
  expect(m.below).toBeGreaterThan(0)
  expect(m.belowRight).toBeGreaterThan(m.imgLeft)
})

test('the Resume button links a real PDF in each language', async ({ page, request }) => {
  await page.goto('/')
  const en = page.getByRole('link', { name: 'Download Resume' })
  await expect(en).toHaveAttribute('href', 'resume/Sirunpat-Boonma-Resume-EN.pdf')
  const res = await request.get('/resume/Sirunpat-Boonma-Resume-EN.pdf')
  expect(res.ok()).toBe(true)
  expect(res.headers()['content-type']).toContain('pdf')
  await page.getByRole('button', { name: 'ไทย' }).click()
  await expect(page.locator('a.hero-resume')).toHaveAttribute('href', 'resume/Sirunpat-Boonma-Resume-TH.pdf')
  expect((await request.get('/resume/Sirunpat-Boonma-Resume-TH.pdf')).ok()).toBe(true)
})

test('no console errors on load (missing photos aside)', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(errors).toEqual([])
})

test('the page opens in English and the toggle switches to Thai and is remembered', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText('I like to see the whole system first')).toBeVisible()

  await page.getByRole('button', { name: 'ไทย' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'th')
  await expect(page.getByText('ผมชอบมองระบบให้เห็นทั้งภาพ')).toBeVisible()

  await page.reload()
  await expect(page.getByText('ผมชอบมองระบบให้เห็นทั้งภาพ')).toBeVisible()
  const bad = (await new AxeBuilder({ page }).analyze()).violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  )
  expect(bad.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

test('sections below the fold are hidden until scrolled to, then fade in', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  const education = page.locator('#education')
  await expect(education).toHaveCSS('opacity', '0')
  await education.scrollIntoViewIfNeeded()
  await expect(education).toHaveCSS('opacity', '1')
})

test('with reduced motion every section is visible without scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#education')).toHaveCSS('opacity', '1')
})

test('self-taught skills sit in their group as a plain row: icon and name, nothing else', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  const row = page.locator('.skill-row', { hasText: 'Linux' })
  await expect(row).toHaveText('Linux')
  await expect(row.locator('.skill-icon svg')).toBeVisible()
  await expect(row.getByRole('button')).toHaveCount(0)
})

test('contact: rows show readable addresses and the copy button confirms', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  const rows = page.getByRole('list', { name: 'Ways to reach me' })
  await expect(rows).toContainText('github.com/sirunpat-colla')
  await expect(rows).toContainText('sirunpatfn@gmail.com')

  await page.getByRole('button', { name: 'Copy email' }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('sirunpatfn@gmail.com')
})

test('hero: the name is the h1 and the two key phrases are highlighted', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sirunpat Boonma')
  await expect(page.locator('.hero-intro mark')).toHaveText([
    'more than 5,000 automated tests',
    'Top 50 finalists at the OIC InsurTech Award',
  ])
})

test('projects and activities carry highlighted phrases, and the hero no longer names software engineering', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#projects mark')).toHaveCount(7)
  await expect(page.locator('#activities mark')).toHaveCount(3)
  await expect(page.locator('#projects mark').first()).toHaveText('deaf and hard-of-hearing viewers')
  await expect(page.locator('.hero-role')).toHaveText('DevOps · Cyber Security')
  await expect(page.locator('.open-to').first()).toHaveText('Open to DevOps and Cyber Security internships')
})

test('certificate links open the real files in a new tab', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const links = page.locator('a.cert-link')
  await expect(links).toHaveCount(4)
  const expected: Record<string, string> = {
    'certs/oic-insurtech-award-2026.pdf': 'application/pdf',
    'certs/aws-kiro-challenge-2026.pdf': 'application/pdf',
    'certs/cyber-security-camp-2026.jpg': 'image/jpeg',
  }
  for (let i = 0; i < 4; i++) {
    const href = (await links.nth(i).getAttribute('href'))!
    expect(Object.keys(expected), href).toContain(href)
    const res = await page.request.get(href)
    expect(res.status(), href).toBe(200)
    expect(res.headers()['content-type'], href).toContain(expected[href])
  }
  const popup = context.waitForEvent('page')
  await page.getByRole('link', { name: 'View certificate: Cyber Security Camp' }).click()
  const opened = await popup
  expect(opened.url()).toContain('certs/cyber-security-camp-2026.jpg')
  expect(page.url()).not.toContain('certs/')
})

test('this website is listed as a project, laid out two by two', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const rows = page.locator('#projects .project-row')
  await expect(rows).toHaveCount(4)
  await expect(page.getByRole('heading', { level: 3, name: 'My Portfolio Web' })).toBeVisible()
  const box = async (i: number) => (await rows.nth(i).boundingBox())!
  const [a, b, c] = [await box(0), await box(1), await box(2)]
  expect(b.x).toBeGreaterThan(a.x + 50) // second card sits beside the first
  expect(Math.abs(c.x - a.x)).toBeLessThan(2) // third card starts the next row
  expect(c.y).toBeGreaterThan(a.y + 50)
})

test('the result stamp and the typed git log line appear', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.stamp')).toHaveText('Top 50 Finalist (Aug 2026)')
  const stamp = page.locator('.build-stamp')
  await stamp.scrollIntoViewIfNeeded()
  await expect(stamp).toHaveText(/^\$ git log -1 --oneline [0-9a-f]{7,} .+ \(\d{4}-\d{2}-\d{2}\)$/)
  const box = await stamp.boundingBox()
  expect(box!.width).toBeGreaterThan(100)
})


test('with motion allowed, the git log line is hidden until seen, then types itself out', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const stamp = page.locator('.build-stamp')
  await expect(stamp).not.toHaveClass(/is-in/)
  await expect(stamp).toHaveCSS('clip-path', 'inset(0px 100% 0px 0px)')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(stamp).toHaveClass(/is-in/)
  // Typing finished: nothing is clipped any more (browsers print the end value in different forms).
  await expect(stamp).toHaveCSS('clip-path', /^inset\(0px( 0%)?( 0px)*\)$/, { timeout: 6000 })
})


test('index: pressing a count explains the skill and its link jumps to the work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.getByRole('button', { name: '1: where Docker + Docker Compose was used' }).click()
  const panel = page.locator('#skill-panel-docker')
  await expect(panel).toContainText('Used in 1 piece of work')
  await panel.getByRole('link', { name: 'SignLearn' }).click()
  await expect(page).toHaveURL(/#project-signlearn$/)
  await expect(page.locator('#project-signlearn')).toBeInViewport()
})

test('graph: skills on the left, projects on the right, a panel that stays in view while you scroll the list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.getByRole('button', { name: 'Graph', exact: true }).click()

  const skills = page.locator('.sg-skills')
  const projects = page.locator('.sg-sources')
  expect((await skills.boundingBox())!.x).toBeLessThan((await projects.boundingBox())!.x)

  await page.getByRole('button', { name: 'PyTorch' }).click()
  const detail = page.getByRole('region', { name: 'Details' })
  await expect(detail).toContainText('PyTorch')
  await expect(detail).toContainText('Used in 1 piece of work')
  await expect(detail.getByRole('link', { name: 'AI Lucent' })).toBeVisible()

  // The list is tall; the panel must still be on screen after scrolling to the bottom of it.
  await page.getByRole('button', { name: 'Steganography' }).scrollIntoViewIfNeeded()
  await expect(detail).toBeInViewport({ ratio: 0.9 })
})

test('graph: pressing a project lights its lines and lists the skills it used', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.getByRole('button', { name: 'Graph', exact: true }).click()
  await page.getByRole('button', { name: 'My Portfolio Web' }).click()
  await expect(page.locator('path[data-source="portfolio-site"][data-active="true"]')).toHaveCount(6)
  await expect(page.getByRole('region', { name: 'Details' })).toContainText('Uses 6 skills')
})

test('graph: the lines and both columns are exactly as tall as the graph, at any width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [1280, 1100, 900]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Graph', exact: true }).click()
    const heights = await page.evaluate(() => {
      const h = (s: string) => document.querySelector(s)!.getBoundingClientRect().height
      return { graph: h('.skill-graph'), lines: h('.sg-lines'), skills: h('.sg-skills'), sources: h('.sg-sources') }
    })
    expect(heights.lines, `lines at ${width}`).toBeCloseTo(heights.graph, 0)
    expect(heights.skills, `skills at ${width}`).toBeCloseTo(heights.graph, 0)
    expect(heights.sources, `sources at ${width}`).toBeCloseTo(heights.graph, 0)
  }
})
