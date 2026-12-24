/*
 * SPDX-License-Identifier: MIT
 *
 * MIT License
 *
 * Copyright (c) 2026 Benicio Pera
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
 * following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or substantial
 * portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
 * LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
 * EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
 * USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import {
  dialogRect, sameDialogRect, createAnchoredPosition,
  type DialogRect, type PreferredDirection, type TriggerGeometry,
} from './anchored-position.js'
import {
  anchorWeight, centerOffset, createTimeline, fadeExitTarget, fitTo, followTranslation,
  playTimeline, readAppearance, type ActiveTransition, type ButtonVisual, type Geometry,
} from './timeline.js'

export type DialogPosition = 'centered' | 'anchored'
export type { PreferredDirection }
export type CloseAction = { close: () => void }

export type DialogOptions = {
  open: boolean
  onOpenChange: (open: boolean) => void
  triggerId?: string
  animated?: boolean
  highPerformance?: boolean
  position?: DialogPosition
  preferredDirection?: PreferredDirection
  closeOnEscape?: boolean
  dismissableMask?: boolean
}

type DialogElements = {
  dialog: HTMLDialogElement
  panelLayer: HTMLDivElement
  panelMotion: HTMLDivElement
  panel: HTMLDivElement
  backdrop: HTMLDivElement
  buttonLayer: HTMLDivElement
  metrics: HTMLDivElement
}

function viewportRect(rect: DialogRect, origin: DialogRect) {
  return dialogRect(rect.left + origin.left, rect.top + origin.top, rect.right + origin.left, rect.bottom + origin.top)
}

function visibleButtonRect(rect: DialogRect, { bounds, visible }: TriggerGeometry) {
  const scaleX = rect.width / bounds.width
  const scaleY = rect.height / bounds.height
  return dialogRect(
    rect.left + (visible.left - bounds.left) * scaleX,
    rect.top + (visible.top - bounds.top) * scaleY,
    rect.right - (bounds.right - visible.right) * scaleX,
    rect.bottom - (bounds.bottom - visible.bottom) * scaleY,
  )
}

function sameTriggerClip(before: TriggerGeometry, after: TriggerGeometry) {
  return before.visible.width === after.visible.width && before.visible.height === after.visible.height &&
    before.visible.left - before.bounds.left === after.visible.left - after.bounds.left &&
    before.visible.top - before.bounds.top === after.visible.top - after.bounds.top
}

type DialogLayout = ReturnType<ReturnType<typeof createAnchoredPosition>['measure']>
function measureGeometry(layer: HTMLDivElement, layout?: DialogLayout): Geometry {
  const panel = layer.getBoundingClientRect()
  if (!layout) return { panel }
  const { current, origin, placement } = layout
  return {
    panel,
    placement: placement && viewportRect(placement.rect, origin),
    trigger: current,
  }
}

function sameGeometry(before: Geometry, after: Geometry) {
  const { trigger: from, placement: fromPlacement } = before
  const { trigger: to, placement: toPlacement } = after
  return sameDialogRect(before.panel, after.panel) &&
    (fromPlacement && toPlacement ? sameDialogRect(fromPlacement, toPlacement) : fromPlacement === toPlacement) &&
    (from && to ? from.element === to.element && sameDialogRect(from.bounds, to.bounds) &&
      sameDialogRect(from.visible, to.visible) : from === to)
}

export function createDialogController({
  dialog: element, panelLayer, panelMotion, panel, backdrop, buttonLayer, metrics,
}: DialogElements) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let options: DialogOptions | undefined
  let positionMetrics: HTMLDivElement | null = null
  let animation: ActiveTransition | undefined
  let buttonVisual: ButtonVisual | undefined
  let buttonClip = ''
  let hiddenTrigger: HTMLElement | undefined
  let pressedMask = false
  let positioner: ReturnType<typeof createAnchoredPosition> | undefined

  buttonLayer.inert = true
  metrics.inert = true

  function requestClose() {
    if (options?.open) options.onOpenChange(false)
  }

  function cancel(event: Event) {
    event.preventDefault()
    if (options?.closeOnEscape !== false) requestClose()
  }

  function onPointerDown(event: PointerEvent) {
    pressedMask = event.button === 0 && event.target === event.currentTarget
  }

  function onPointerUp(event: PointerEvent) {
    if (event.target !== event.currentTarget) resetMaskPress()
  }

  function resetMaskPress() {
    pressedMask = false
  }

  function onMaskClick(event: MouseEvent) {
    const clickedMask = pressedMask && event.target === event.currentTarget
    resetMaskPress()
    if (options?.dismissableMask && clickedMask) requestClose()
  }

  function clearAnimation() {
    const active = animation
    if (!active) return

    animation = undefined
    active.exit?.panel?.animation.cancel()
    active.exit?.button?.animation.cancel()
    active.exit?.fade?.cancel()
    for (const effect of active.effects) effect.cancel()
  }

  function removeButtonVisual() {
    buttonVisual?.element.remove()
    buttonVisual = undefined
    buttonClip = ''
  }

  function restoreTrigger() {
    if (!hiddenTrigger) return

    // Reveal the original before re-enabling its own transitions.
    hiddenTrigger.setAttribute('data-animated-button-morphing', 'restoring')
    if (hiddenTrigger.isConnected) void getComputedStyle(hiddenTrigger).opacity
    hiddenTrigger.removeAttribute('data-animated-button-morphing')
    hiddenTrigger = undefined
  }

  function clipButtonVisual(element: HTMLDivElement, bounds: DialogRect, visible: DialogRect) {
    const inset = sameDialogRect(bounds, visible) ? '' :
      `inset(${visible.top - bounds.top}px ${bounds.right - visible.right}px ${bounds.bottom - visible.bottom}px ${visible.left - bounds.left}px)`
    if (buttonClip === inset) return
    element.style.clipPath = inset
    buttonClip = inset
  }

  function placeButtonVisual(element: HTMLDivElement, bounds: DialogRect, visible: DialogRect) {
    Object.assign(element.style, {
      left: `${bounds.left}px`, top: `${bounds.top}px`,
      width: `${bounds.width}px`, height: `${bounds.height}px`,
    })
    clipButtonVisual(element, bounds, visible)
  }

  function mountButtonVisual(trigger: HTMLElement, bounds: DialogRect, visible: DialogRect, layer: HTMLDivElement) {
    if (hiddenTrigger === trigger && buttonVisual) {
      placeButtonVisual(buttonVisual.element, bounds, visible)
      return buttonVisual
    }

    removeButtonVisual()
    if (hiddenTrigger !== trigger) restoreTrigger()
    else trigger.setAttribute('data-animated-button-morphing', 'measuring')
    const copy = trigger.cloneNode(true) as HTMLElement
    const originals = [trigger, ...trigger.querySelectorAll('*')]
    for (const [index, node] of [copy, ...copy.querySelectorAll('*')].entries()) {
      node.removeAttribute('id')
      node.removeAttribute('autofocus')
      for (const name of node.getAttributeNames()) {
        if (name.startsWith('on')) node.removeAttribute(name)
      }
      if (!(node instanceof HTMLElement || node instanceof SVGElement)) continue

      const computed = getComputedStyle(originals[index])
      for (let i = 0; i < computed.length; i++) {
        const property = computed[i]
        node.style.setProperty(property, computed.getPropertyValue(property))
      }
      node.style.transition = 'none'
      node.style.animation = 'none'
    }
    copy.removeAttribute('data-animated-button')
    copy.removeAttribute('data-animated-button-morphing')
    if (copy instanceof HTMLButtonElement) copy.type = 'button'

    Object.assign(copy.style, {
      position: 'absolute', inset: 'auto', left: '0', top: '0',
      width: '100%', height: '100%',
      minWidth: '0', minHeight: '0', maxWidth: 'none', maxHeight: 'none',
      boxSizing: 'border-box', margin: '0',
      transform: 'none', translate: 'none', rotate: 'none', scale: 'none',
    })

    const surface = copy.cloneNode(false) as HTMLElement
    surface.setAttribute('data-animated-button-surface', '')
    copy.setAttribute('data-animated-button-content', '')
    // Preserve the original box and layout for the contents while the surface paints the button.
    Object.assign(copy.style, {
      appearance: 'none', background: 'none', borderColor: 'transparent', borderImage: 'none',
      boxShadow: 'none', outline: 'none', transformOrigin: 'center',
    })

    const element = layer.ownerDocument.createElement('div')
    element.style.position = 'absolute'
    placeButtonVisual(element, bounds, visible)
    element.append(surface, copy)
    layer.append(element)
    trigger.setAttribute('data-animated-button-morphing', '')
    hiddenTrigger = trigger
    buttonVisual = { element, surface, content: copy }
    return buttonVisual
  }

  function clearExit() {
    if (!element.hasAttribute('data-closing')) return

    if (element.popover === 'manual') {
      element.hidePopover()
      element.removeAttribute('popover')
    }
    element.inert = false
    element.removeAttribute('data-closing')
  }

  function beginExit() {
    if (!element.open) return

    // Release the native modal immediately and keep its surface for the exit animation.
    resetMaskPress()
    element.setAttribute('data-closing', '')
    element.close()
    element.inert = true
    if (typeof element.showPopover === 'function') {
      element.popover = 'manual'
      element.showPopover()
    }
  }

  function showModal() {
    if (element.open) return

    clearExit()
    const { scrollbarGutter } = getComputedStyle(document.documentElement)
    element.toggleAttribute('data-reserve-gutter',
      scrollbarGutter !== 'stable both-edges' && window.innerWidth > document.documentElement.clientWidth)
    element.showModal()
  }

  function closeModal() {
    resetMaskPress()
    clearExit()
    removeButtonVisual()
    restoreTrigger()
    if (element.open) element.close()
    stopPositioning()
    element.removeAttribute('data-reserve-gutter')
  }

  function stopPositioning() {
    positioner?.stop()
    positioner = undefined
  }

  function onNativeClose() {
    // The event is queued, so the dialog may already have reopened.
    if (!options?.open || element.open || element.hasAttribute('data-closing')) return
    clearAnimation()
    closeModal()
    requestClose()
  }

  function trackPosition() {
    const tracker = createAnchoredPosition({
      root: element,
      layer: panelLayer,
      panel,
      metrics: positionMetrics,
      getTrigger: () => {
        const triggerId = options?.triggerId
        return triggerId ? element.ownerDocument.getElementById(triggerId) : null
      },
      getPreferredDirection: () => options?.preferredDirection ?? 'auto',
    })
    function followScroll() {
      return !!animation?.exit && followExit(animation, tracker.measureTrigger())
    }
    tracker.track((layoutChanged) => {
      const active = animation
      if (!active) {
        if (element.open) tracker.place()
        return
      }

      // Scrolling only changes the return target. Keep the running morph intact.
      if (!layoutChanged && followScroll()) return

      const opening = options?.open ?? false
      const layout = tracker.measure(!opening)
      const next = measureGeometry(panelLayer, layout)
      if (active.exit && sameDialogRect(active.timeline.geometry.panel, next.panel) &&
        followExit(active, next.trigger)) return
      if (!sameGeometry(active.timeline.geometry, next)) startTransition(opening, layout)
    }, followScroll)
    return tracker
  }

  function followExit(active: ActiveTransition, target?: TriggerGeometry) {
    const { timeline, exit } = active
    const source = timeline.geometry.trigger
    if (!exit || !source) return false
    const remaining = active.remaining()
    if (!remaining) return true
    const fadeLayer = timeline.button ? buttonLayer : panelLayer
    if (!target || target.element !== source.element) {
      fadeExitTarget(exit, fadeLayer, true, remaining)
      return true
    }
    if (source.bounds.width !== target.bounds.width || source.bounds.height !== target.bounds.height) return false
    // A change in clipping changes the size of the morph, so translation alone cannot follow it.
    if (timeline.button && !sameTriggerClip(source, target)) return false
    fadeExitTarget(exit, fadeLayer, false, remaining)

    const time = active.time()
    const weight = anchorWeight(timeline, time)
    if (active.sample(time).panel.opacity > 0) {
      exit.panel = followTranslation(timeline.panel, exit.panel, centerOffset(source.visible, target.visible),
        exit, remaining, weight)
    }
    if (timeline.button) {
      exit.button = followTranslation(timeline.button.element, exit.button, centerOffset(source.bounds, target.bounds),
        exit, remaining, weight)
    }
    return true
  }

  function finishTransition(opening: boolean) {
    clearAnimation()
    if (opening) {
      removeButtonVisual()
      if (positionMetrics) positioner?.place()
      else stopPositioning()
    } else closeModal()
  }

  function startTransition(opening: boolean, measured?: DialogLayout) {
    const highPerformance = options?.highPerformance === true
    const active = animation
    const time = active?.time() ?? 0
    const frame = active?.sample(time)
    const previousPanel = frame && readAppearance(panelMotion, highPerformance ? 0 : frame.panel.blur)
    const previousBackdrop = frame && Number(getComputedStyle(backdrop).opacity)
    const previousButton = buttonVisual && frame?.button &&
      readAppearance(buttonVisual.element, highPerformance ? 0 : frame.button.blur)
    if (active?.exit?.fade) {
      const fading = previousButton ?? previousPanel
      const fadeLayer = previousButton ? buttonLayer : panelLayer
      if (fading) fading.opacity *= Number(getComputedStyle(fadeLayer).opacity)
    }

    clearAnimation()
    if (opening) showModal()
    else beginExit()

    const layout = measured ?? positioner?.measure(!opening)
    if (opening && layout?.placement) positioner?.place(layout.placement)
    const geometry = measureGeometry(panelLayer, layout)
    const anchor = geometry.trigger
    let button: ButtonVisual | undefined
    if (anchor?.element.hasAttribute('data-animated-button') && geometry.panel.width && geometry.panel.height) {
      button = mountButtonVisual(anchor.element, anchor.bounds, anchor.visible, buttonLayer)
    } else if (!anchor && previousButton) {
      // Let the visual finish fading if its source was clipped or removed.
      button = buttonVisual
    } else removeButtonVisual()
    if (!anchor || !button) restoreTrigger()

    const canContinue = active && active.timeline.travels === !!anchor &&
      (!anchor || !!active.timeline.button === !!button)
    const timeline = createTimeline(canContinue ? active.timeline.opening : opening, panelMotion, panelLayer,
      backdrop, geometry, highPerformance, button)
    const start = canContinue ? Math.min(time, timeline.duration) : 0
    const buttonBounds = button && (anchor?.bounds ?? button.element.getBoundingClientRect())
    const previousTrigger = active?.timeline.geometry.trigger
    const initialButton = previousButton && buttonBounds && {
      ...previousButton,
      pose: previousTrigger && anchor
        ? fitTo(buttonBounds, visibleButtonRect(previousButton.rect, previousTrigger), anchor.visible)
        : fitTo(buttonBounds, previousButton.rect),
    }
    const initial = previousPanel && {
      panel: { ...previousPanel, pose: fitTo(geometry.panel, previousPanel.rect) },
      backdrop: previousBackdrop ?? 0,
      button: initialButton,
    }
    const transition = playTimeline(timeline, start, opening, initial)
    if (!transition) {
      finishTransition(opening)
      return
    }
    animation = transition
    // WAAPI rejects finished promises when a transition is interrupted.
    const settle = () => {
      if (animation === transition) finishTransition(opening)
    }
    void Promise.all(transition.effects.map(effect => effect.finished)).then(settle, settle)
  }

  function sync() {
    if (!options) return

    const opening = options.open
    const highPerformance = options.highPerformance === true
    if (opening && !element.open && !element.hasAttribute('data-closing')) {
      const anchored = options.position === 'anchored'
      positionMetrics = anchored ? metrics : null
      if (anchored) element.dataset.position = 'anchored'
      else delete element.dataset.position
    }

    if (options.animated === false || motion.matches || typeof panelMotion.animate !== 'function') {
      clearAnimation()
      removeButtonVisual()
      restoreTrigger()
      if (opening) {
        if (positionMetrics) positioner ??= trackPosition()
        else stopPositioning()
        showModal()
        positioner?.place()
      } else closeModal()
      return
    }
    if (element.open === opening && (!animation || animation.timeline.highPerformance === highPerformance)) return

    positioner ??= trackPosition()
    startTransition(opening)
  }

  const listeners = new AbortController()
  const { signal } = listeners
  element.addEventListener('cancel', cancel, { signal })
  element.addEventListener('close', onNativeClose, { signal })
  element.addEventListener('pointerdown', onPointerDown, { signal })
  element.addEventListener('pointerup', onPointerUp, { signal })
  element.addEventListener('pointercancel', resetMaskPress, { signal })
  element.addEventListener('click', onMaskClick, { signal })
  motion.addEventListener('change', sync, { signal })

  return {
    update(next: DialogOptions) {
      const previous = options
      const highPerformance = next.highPerformance === true
      options = next
      element.setAttribute('closedby', next.closeOnEscape === false ? 'none' : 'closerequest')
      element.toggleAttribute('data-high-performance', highPerformance)
      if (previous?.triggerId !== next.triggerId || previous?.preferredDirection !== next.preferredDirection) {
        positioner?.invalidate()
      }
      if (previous?.open !== next.open || previous?.animated !== next.animated ||
        (previous?.highPerformance === true) !== highPerformance) sync()
    },
    destroy() {
      listeners.abort()
      clearAnimation()
      closeModal()
    },
  }
}
