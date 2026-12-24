import { expect, test, type Locator } from '@playwright/test'

type Box = { x: number; y: number; width: number; height: number }

function expectSameSize(actual: Pick<Box, 'width' | 'height'>, expected: Pick<Box, 'width' | 'height'>) {
  expect(Math.abs(actual.width - expected.width), 'width').toBeLessThan(0.5)
  expect(Math.abs(actual.height - expected.height), 'height').toBeLessThan(0.5)
}

function expectSameBox(actual: Box, expected: Box) {
  for (const property of ['x', 'y', 'width', 'height'] as const) {
    expect(Math.abs(actual[property] - expected[property]), property).toBeLessThan(1)
  }
}

async function sampleMorph(dialog: Locator, activator: string, changeClip = false) {
  return dialog.evaluate(async (element, { activator, changeClip }) => {
    const panelLayer = element.querySelector<HTMLDivElement>('.animated-dialog__layer')!
    const panel = panelLayer.querySelector<HTMLDivElement>(':scope > div')!
    const buttonVisual = () => element.querySelector<HTMLDivElement>('.animated-dialog__button-layer > div')!
    const nextFrame = () => new Promise(requestAnimationFrame)
    document.querySelector<HTMLButtonElement>(activator)!.click()
    await nextFrame()

    let beforeClipChange: Box | undefined
    if (changeClip) {
      for (const animation of element.getAnimations({ subtree: true })) {
        animation.pause()
        animation.currentTime = Number(animation.effect!.getTiming().duration) * 0.2
      }
      beforeClipChange = visibleBox(buttonVisual())
      const clip = document.querySelector<HTMLDivElement>('#trigger-clip')!
      clip.style.width = '32px'
      clip.scrollLeft = 80
      clip.dispatchEvent(new Event('scroll'))
      await nextFrame()
      await nextFrame()
    }

    const button = buttonVisual()
    const content = button.querySelector<HTMLElement>('[data-animated-button-content]')!
    const text = document.createRange()
    text.selectNodeContents(content)
    const animations = [...panelLayer.getAnimations(), ...panel.getAnimations(), ...button.getAnimations({ subtree: true })]
    const hasFilterKeyframes = animations.some(animation =>
      (animation.effect as KeyframeEffect).getKeyframes().some(frame => 'filter' in frame))
    const positions = animations.map(animation => animation.currentTime)
    for (const animation of animations) animation.pause()

    function seek(progress: number) {
      for (const animation of animations) {
        animation.currentTime = Number(animation.effect!.getTiming().duration) * progress
      }
    }

    function visibleBox(node: HTMLDivElement) {
      const rect = node.getBoundingClientRect()
      const clip = node.style.clipPath
      if (!clip) return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }

      const [top, right = top, bottom = top, left = right] = clip.slice(6, -1).split(' ').map(parseFloat)
      const scaleX = rect.width / parseFloat(node.style.width)
      const scaleY = rect.height / parseFloat(node.style.height)
      return {
        x: rect.x + left * scaleX,
        y: rect.y + top * scaleY,
        width: rect.width - (left + right) * scaleX,
        height: rect.height - (top + bottom) * scaleY,
      }
    }

    try {
      seek(0)
      const start = visibleBox(button)
      seek(0.15)
      const earlyPanel = {
        blur: blurRadius(getComputedStyle(panelLayer)),
        opacity: Number(getComputedStyle(panel).opacity),
      }
      for (let step = 1; step < 60; step++) {
        seek(step / 60)
        const buttonStyle = getComputedStyle(button)
        const panelStyle = getComputedStyle(panel)
        const buttonOpacity = Number(buttonStyle.opacity)
        const panelOpacity = Number(panelStyle.opacity)
        if (buttonOpacity <= 0.6 && buttonOpacity >= 0.4 && panelOpacity >= 0.4) {
          const { width, height } = text.getBoundingClientRect()
          const overlap = {
            panel: visibleBox(panel), button: visibleBox(button),
            label: { width, height },
            panelBlur: blurRadius(panelStyle) + blurRadius(getComputedStyle(panelLayer)),
            buttonBlur: blurRadius(getComputedStyle(content)),
          }
          seek(0.999)
          return { start, earlyPanel, overlap, end: visibleBox(button), beforeClipChange, hasFilterKeyframes }
        }
      }
      throw new Error('The button and panel never reached the middle of the crossfade')
    } finally {
      for (const [index, animation] of animations.entries()) {
        animation.currentTime = positions[index]
        animation.play()
      }
    }

    function blurRadius(style: CSSStyleDeclaration) {
      return Number(style.filter.match(/^blur\(([\d.]+)px\)$/)?.[1] ?? 0)
    }
  }, { activator, changeClip })
}

test('keeps the close button beside a multiline dialog heading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const dialog = page.locator('#centered-dialog')
  const heading = dialog.locator('.animated-dialog__heading')
  const close = dialog.getByRole('button', { name: 'Close dialog' })
  await dialog.evaluate(element => { element.style.width = '26rem' })
  await heading.evaluate(element => {
    const description = document.createElement('p')
    description.dataset.slot = 'description'
    description.textContent = 'A native dialog that smoothly morphs from its trigger button.'
    element.append(description)
  })
  await page.locator('#centered-trigger').click()

  for (const width of [1100, 320]) {
    await page.setViewportSize({ width, height: 850 })
    const headingBox = (await heading.boundingBox())!
    const closeBox = (await close.boundingBox())!
    expect(Math.abs(closeBox.y - headingBox.y)).toBeLessThan(1)
    expect(closeBox.x).toBeGreaterThan(headingBox.x + headingBox.width)
  }

  await close.click()
  await expect(dialog).toBeHidden()
})

for (const position of ['centered', 'anchored']) {
  test(`sizes the ${position} panel using inline styles and a CSS class`, async ({ page }) => {
    await page.goto('/')
    const trigger = page.locator(`#${position}-trigger`)
    const dialog = page.locator(`#${position}-dialog`)
    const panel = dialog.locator('.animated-dialog__panel')
    const body = dialog.locator('[data-slot="body"]')
    await trigger.evaluate(element => { element.style.width = '300px' })
    await dialog.evaluate(element => {
      element.style.width = '264px'
      element.style.height = '244px'
    })

    await trigger.click()
    await expect(panel).toHaveCSS('width', '264px')
    await expect(panel).toHaveCSS('height', '244px')
    await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)

    await page.addStyleTag({ content: '.animated-dialog.sized-dialog { width: min(36rem, 80vw); height: 40vh; }' })
    await dialog.evaluate(element => {
      element.style.removeProperty('width')
      element.style.removeProperty('height')
      element.classList.add('sized-dialog')
    })
    await expect(panel).toHaveCSS('width', '576px')
    await expect(panel).toHaveCSS('height', '340px')

    await page.setViewportSize({ width: 480, height: 400 })
    await expect(panel).toHaveCSS('width', '384px')
    await expect(panel).toHaveCSS('height', '160px')

    await dialog.evaluate(element => {
      element.style.width = '900px'
      element.style.height = '900px'
    })
    await expect.poll(async () => (await panel.boundingBox())!.width).toBeGreaterThan(384)
    await expect.poll(async () => (await panel.boundingBox())!.height).toBeGreaterThan(160)
    await expect.poll(async () => (await panel.boundingBox())!.width).toBeLessThanOrEqual(448)
    await expect.poll(async () => (await panel.boundingBox())!.height).toBeLessThanOrEqual(368)

    await body.evaluate(element => {
      const content = document.createElement('div')
      content.style.height = '500px'
      element.append(content)
    })
    await dialog.evaluate(element => {
      element.classList.remove('sized-dialog')
      element.style.removeProperty('height')
      element.style.setProperty('--animated-dialog-height', '180px')
    })
    await expect(panel).toHaveCSS('height', '180px')
    expect(await body.evaluate(element => {
      element.scrollTop = 30
      return element.scrollTop
    })).toBeGreaterThan(0)

    await dialog.evaluate(element => { element.style.removeProperty('--animated-dialog-height') })
    await expect.poll(async () => (await panel.boundingBox())!.height).toBeGreaterThan(180)
  })

  test(`scrolls only the ${position} body and applies padding per section`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const trigger = page.locator(`#${position}-trigger`)
    const dialog = page.locator(`#${position}-dialog`)
    const panel = dialog.locator('.animated-dialog__panel')
    const header = dialog.locator('[data-slot="header"]')
    const body = dialog.locator('[data-slot="body"]')
    const footer = dialog.locator('[data-slot="footer"]')
    await body.evaluate(element => {
      const content = document.createElement('div')
      content.style.height = '600px'
      element.append(content)
    })
    await dialog.evaluate(element => {
      element.style.width = '560px'
      element.style.height = '360px'
      element.style.setProperty('--animated-dialog-max-width', '480px')
      element.style.setProperty('--animated-dialog-max-height', '320px')
    })
    await trigger.click()
    await expect(dialog).toHaveAccessibleName(new RegExp(`^${position} dialog$`, 'i'))
    await expect(panel).toHaveCSS('width', '480px')
    await expect(panel).toHaveCSS('height', '320px')
    await expect(header).toHaveCSS('padding-top', '28px')
    await expect(body).toHaveCSS('padding-top', '0px')
    await expect(footer).toHaveCSS('padding-bottom', '28px')

    await dialog.evaluate(element => {
      element.style.setProperty('--animated-dialog-header-padding', '12px 17px')
      element.style.setProperty('--animated-dialog-body-padding', '0')
      element.style.setProperty('--animated-dialog-footer-padding', '16px 21px')
    })
    await expect(header).toHaveCSS('padding', '12px 17px')
    await expect(body).toHaveCSS('padding', '0px')
    await expect(footer).toHaveCSS('padding', '16px 21px')

    const headerBox = (await header.boundingBox())!
    const footerBox = (await footer.boundingBox())!
    await body.hover()
    await page.mouse.wheel(0, 200)
    await expect.poll(() => body.evaluate(element => element.scrollTop)).toBeGreaterThan(0)
    expect(await panel.evaluate(element => {
      element.scrollTop = 40
      return element.scrollTop
    })).toBe(0)
    expectSameBox((await header.boundingBox())!, headerBox)
    expectSameBox((await footer.boundingBox())!, footerBox)

    await footer.getByRole('button', { name: 'Done' }).click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test(`the ${position} morph grows the button while keeping the label at its original size`, async ({ page }) => {
    await page.goto('/')
    const trigger = page.locator(`#${position}-trigger`)
    const dialog = page.locator(`#${position}-dialog`)
    await dialog.evaluate(element => { element.style.height = '500px' })
    const triggerBox = (await trigger.boundingBox())!
    const labelSize = await trigger.evaluate(element => {
      const text = document.createRange()
      text.selectNodeContents(element)
      const { width, height } = text.getBoundingClientRect()
      return { width, height }
    })
    const opening = await sampleMorph(dialog, `#${position}-trigger`)
    expectSameBox(opening.start, triggerBox)
    expect(opening.overlap.button.width).toBeGreaterThan(triggerBox.width * 1.1)
    expect(opening.overlap.button.height).toBeGreaterThan(triggerBox.height * 1.1)
    expectSameBox(opening.overlap.button, opening.overlap.panel)
    expectSameSize(opening.overlap.label, labelSize)
    expect(opening.overlap.buttonBlur).toBeGreaterThan(0)
    expect(opening.overlap.panelBlur).toBeGreaterThan(0)
    await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)

    const closing = await sampleMorph(dialog, `#${position}-dialog .animated-dialog__close`)
    expect(closing.earlyPanel.opacity).toBeCloseTo(1)
    expect(closing.earlyPanel.blur).toBeGreaterThan(2)
    expect(closing.overlap.button.width).toBeGreaterThan(triggerBox.width * 1.1)
    expect(closing.overlap.button.height).toBeGreaterThan(triggerBox.height * 1.05)
    expectSameBox(closing.overlap.button, closing.overlap.panel)
    expectSameSize(closing.overlap.label, labelSize)
    expect(closing.overlap.buttonBlur).toBeGreaterThan(0)
    expect(closing.overlap.panelBlur).toBeGreaterThan(0)
    expectSameBox(closing.end, triggerBox)
    await expect(dialog).not.toHaveAttribute('data-closing')
  })
}

test('high performance keeps the morph and fade without animating blur', async ({ page }) => {
  await page.goto('/')
  const dialog = page.locator('#centered-dialog')
  const backdrop = dialog.locator('.animated-dialog__backdrop')
  await dialog.evaluate(element => element.style.setProperty('--animated-dialog-backdrop-blur', 'blur(8px)'))
  await expect(backdrop).toHaveCSS('backdrop-filter', 'blur(8px)')
  await page.getByLabel('High performance').check()
  await expect(backdrop).toHaveCSS('backdrop-filter', 'none')

  const opening = await sampleMorph(dialog, '#centered-trigger')
  expect(opening.hasFilterKeyframes).toBe(false)
  expect(opening.overlap.button.width).toBeGreaterThan(opening.start.width)
  expectSameBox(opening.overlap.button, opening.overlap.panel)
  await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)

  const closing = await sampleMorph(dialog, '#centered-dialog .animated-dialog__close')
  expect(closing.hasFilterKeyframes).toBe(false)
  expectSameBox(closing.overlap.button, closing.overlap.panel)
  expectSameBox(closing.end, opening.start)
  await expect(dialog).toBeHidden()

  await page.getByLabel('High performance').uncheck()
  await expect(backdrop).toHaveCSS('backdrop-filter', 'blur(8px)')
})

test('can enable high performance mid-morph and reverse without restoring blur', async ({ page }) => {
  await page.goto('/')
  const dialog = page.locator('#centered-dialog')
  const snapshots = await page.getByLabel('High performance').evaluate(async (control: HTMLInputElement) => {
    const element = document.querySelector<HTMLDialogElement>('#centered-dialog')!
    const trigger = document.querySelector<HTMLButtonElement>('#centered-trigger')!
    const close = element.querySelector<HTMLButtonElement>('.animated-dialog__close')!
    const nextFrame = () => new Promise(requestAnimationFrame)
    const animations = () => element.getAnimations({ subtree: true })
    const hasFilter = () => animations().some(animation =>
      (animation.effect as KeyframeEffect).getKeyframes().some(frame => 'filter' in frame))
    trigger.click()
    await nextFrame()
    for (const animation of animations()) {
      animation.pause()
      animation.currentTime = 140
    }
    const initialFilter = hasFilter()

    control.click()
    await nextFrame()
    const opening = { filter: hasFilter(), animating: animations().length > 0 }
    close.click()
    await nextFrame()
    const closing = { filter: hasFilter(), animating: animations().length > 0 }
    return { initialFilter, opening, closing }
  })

  expect(snapshots).toEqual({
    initialFilter: true,
    opening: { filter: false, animating: true },
    closing: { filter: false, animating: true },
  })
  await expect(dialog).toBeHidden()
})

test('keeps the dialog shadow visible outside the panel during the mobile morph', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.goto('/')
  await page.addStyleTag({ content: 'html, body { background: white; }' })
  const trigger = page.locator('#centered-trigger')
  const dialog = page.locator('#centered-dialog')
  await trigger.evaluate(element => { element.style.cssText = 'position: fixed; top: 100px; left: 140px' })
  await dialog.evaluate(element => {
    element.style.setProperty('--animated-dialog-backdrop', 'white')
    element.style.setProperty('--animated-dialog-surface', 'white')
    element.style.setProperty('--animated-dialog-shadow', '0 16px 12px black')
    element.style.height = '180px'
  })
  await trigger.click()
  const panel = dialog.locator('.animated-dialog__layer > div')
  await dialog.evaluate(element => {
    for (const animation of element.getAnimations({ subtree: true })) {
      animation.pause()
      animation.currentTime = Number(animation.effect!.getTiming().duration) * 0.3
    }
  })
  await expect(panel).toHaveCSS('filter', /^blur\(/)

  const box = (await panel.boundingBox())!
  // Capture the composited viewport because clipping the screenshot changes WebKit's rendering.
  const screenshot = await page.screenshot({ scale: 'css' })
  const brightness = await page.evaluate(async ({ data, box }) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const x = Math.floor(box.x + box.width / 2)
    const y = Math.ceil(box.y + box.height) + 8
    return context.getImageData(x, y, 1, 1).data[0]
  }, { data: screenshot.toString('base64'), box })
  expect(brightness).toBeLessThan(180)
})

test('an anchored morph follows the visible button when its clipping changes during exit', async ({ page }) => {
  await page.goto('/')
  await page.locator('#anchored-trigger').evaluate(trigger => {
    const clip = document.createElement('div')
    clip.id = 'trigger-clip'
    clip.style.cssText = 'width: 84px; height: 32px; overflow: hidden'
    trigger.style.cssText = 'display: block; width: 120px; height: 44px'
    trigger.before(clip)
    clip.append(trigger)
  })
  const clip = page.locator('#trigger-clip')
  const dialog = page.locator('#anchored-dialog')
  const opening = await sampleMorph(dialog, '#anchored-trigger')
  expectSameBox(opening.start, (await clip.boundingBox())!)
  expectSameBox(opening.overlap.button, opening.overlap.panel)
  await expect(dialog.locator('.animated-dialog__button-layer > div')).toHaveCount(0)

  const closing = await sampleMorph(dialog, '#anchored-dialog .animated-dialog__close', true)
  expectSameBox(closing.start, closing.beforeClipChange!)
  expectSameBox(closing.overlap.button, closing.overlap.panel)
  expectSameBox(closing.end, (await clip.boundingBox())!)
  await expect(dialog).not.toHaveAttribute('data-closing')
})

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
  await dialog.evaluate(element => { element.style.height = '160px' })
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

test('opens and closes instantly with a regular button and animations disabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const example = page.getByRole('region', { name: 'Without a trigger' })
  const button = example.getByRole('button', { name: 'Open' })
  const dialog = page.getByRole('dialog', { name: 'Without a trigger dialog' })
  const element = page.locator('#standalone-dialog')

  await expect(button).not.toHaveAttribute('id')
  await expect(button).not.toHaveAttribute('data-animated-button')
  await button.click()
  await expect(dialog).toBeVisible()
  expect(await element.evaluate(dialog => dialog.getAnimations({ subtree: true }).length)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  await button.click()
  await dialog.getByRole('button', { name: 'Done' }).click()
  expect(await element.getAttribute('data-closing')).toBeNull()
  await expect(dialog).toBeHidden()
})

test('uses the anchored layout without animations with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('#anchored-trigger').click()
  const dialog = page.getByRole('dialog', { name: 'Anchored dialog' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('data-position', 'anchored')
  expect(await dialog.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('#anchored-dialog')).not.toHaveAttribute('data-closing')
})
