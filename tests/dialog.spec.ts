import { expect, test } from '@playwright/test'

test('opens an accessible centered dialog and restores focus on Escape', async ({ page }) => {
  await page.goto('/')
  const trigger = page.locator('#centered-trigger')
  await expect(trigger).toHaveAttribute('aria-controls', 'centered-dialog')
  await trigger.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'Centered dialog' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Close dialog' })).toBeFocused()
  await expect(dialog).toHaveJSProperty('open', true)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(dialog).toBeHidden()
  await expect(page.locator('#centered-dialog')).not.toHaveAttribute('data-closing')
  await expect(trigger).not.toHaveAttribute('data-animated-button-morphing')
})

test('respects both dismissal settings and releases the page as exit starts', async ({ page }) => {
  await page.goto('/')
  const trigger = page.locator('#centered-trigger')
  const dialog = page.locator('#centered-dialog')
  await page.getByLabel('Escape dismisses').uncheck()
  await trigger.click()

  await page.keyboard.press('Escape')
  await page.mouse.click(5, 5)
  await expect(dialog).toHaveJSProperty('open', true)
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await expect(dialog).not.toHaveAttribute('data-closing')

  await page.getByLabel('Backdrop dismisses').check()
  await trigger.click()
  await expect(dialog).toHaveJSProperty('open', true)
  await expect.poll(() => dialog.locator('.animated-dialog__button-layer > div').count()).toBe(0)
  await page.mouse.click(5, 5)
  await expect(dialog).toHaveAttribute('data-closing', '')
  await expect(page.locator('dialog:modal')).toHaveCount(0)
  await page.getByLabel('Backdrop dismisses').uncheck()
  await expect(dialog).toBeHidden()
})

test('reverses an interrupted opening and can reopen during exit', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')

  const snapshots = await page.evaluate(async () => {
    const trigger = document.querySelector<HTMLButtonElement>('#centered-trigger')!
    const dialog = document.querySelector<HTMLDialogElement>('#centered-dialog')!
    const close = dialog.querySelector<HTMLButtonElement>('.animated-dialog__close')!
    const nextFrame = () => new Promise(requestAnimationFrame)
    trigger.click()
    await nextFrame()
    const opened = dialog.matches(':modal')
    for (const animation of dialog.getAnimations({ subtree: true })) animation.currentTime = 180
    close.click()
    await nextFrame()
    const exiting = !dialog.open && dialog.hasAttribute('data-closing')
    trigger.click()
    await nextFrame()
    return { opened, exiting, reopened: dialog.matches(':modal') }
  })

  expect(snapshots).toEqual({ opened: true, exiting: true, reopened: true })
  const dialog = page.getByRole('dialog', { name: 'Centered dialog' })
  await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)
  await expect(dialog).toHaveJSProperty('open', true)
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await expect(page.locator('#centered-dialog')).not.toHaveAttribute('data-closing')
  expect(errors).toEqual([])
})

test('repositions an anchored panel and follows a scrolling return target', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => { document.body.style.minHeight = '160vh' })
  await page.getByLabel('Preferred direction').selectOption('down')
  const trigger = page.locator('#anchored-trigger')
  const dialog = page.locator('#anchored-dialog')
  const layer = dialog.locator('.animated-dialog__layer')
  const anchorDelta = async () => Math.abs((await trigger.boundingBox())!.y - (await layer.boundingBox())!.y)
  await trigger.click()
  await expect(dialog).toHaveAttribute('data-position', 'anchored')
  await expect.poll(anchorDelta).toBeLessThan(2)

  await page.setViewportSize({ width: 700, height: 830 })
  await expect.poll(anchorDelta).toBeLessThan(2)
  const y = (await trigger.boundingBox())!.y
  await page.evaluate(() => window.scrollBy(0, 44))
  await expect.poll(async () => (await trigger.boundingBox())!.y).toBeLessThan(y - 30)
  await expect.poll(anchorDelta).toBeLessThan(2)

  await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)
  await page.evaluate(() => {
    const close = document.querySelector<HTMLButtonElement>('#anchored-dialog .animated-dialog__close')!
    close.click()
  })
  await expect(dialog).toHaveAttribute('data-closing', '')

  const correction = await page.evaluate(async () => {
    window.scrollBy(0, 42)
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    const clone = document.querySelector('#anchored-dialog .animated-dialog__button-layer > div')!
    return clone.getAnimations().some(animation => animation.effect instanceof KeyframeEffect &&
      animation.effect.getKeyframes().some(frame => 'translate' in frame))
  })
  expect(correction).toBe(true)
  await expect(dialog).not.toHaveAttribute('data-closing')
  await expect(trigger).not.toHaveAttribute('data-animated-button-morphing')
})

test('can finish closing when the trigger is removed', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await page.locator('#anchored-trigger').click()
  const dialog = page.locator('#anchored-dialog')
  await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await expect(dialog).toHaveAttribute('data-closing', '')
  await page.locator('#anchored-trigger').evaluate(trigger => trigger.remove())
  await expect(dialog).not.toHaveAttribute('data-closing')
  await expect(dialog.locator('.animated-dialog__button-layer')).toBeEmpty()
  expect(errors).toEqual([])
})

test('opens without morphing when the trigger has no geometry', async ({ page }) => {
  await page.goto('/')
  await page.locator('#custom-trigger').evaluate((trigger: HTMLButtonElement) => {
    trigger.hidden = true
    trigger.click()
  })
  const dialog = page.getByRole('dialog', { name: 'Custom trigger dialog' })
  await expect(dialog).toBeVisible()
  const motion = dialog.locator('.animated-dialog__layer > div')
  await expect(motion).toHaveCSS('transform', 'none')
  await expect(dialog.locator('.animated-dialog__button-layer')).toBeEmpty()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('uses the anchored layout without animations with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('#anchored-trigger').click()
  const dialog = page.getByRole('dialog', { name: 'Anchored dialog' })
  await expect(dialog).toHaveAttribute('data-position', 'anchored')
  expect(await dialog.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('#anchored-dialog')).not.toHaveAttribute('data-closing')
})
