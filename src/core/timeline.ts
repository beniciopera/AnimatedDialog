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
import { interpolate } from 'motion-dom'
import { clamp, cubicBezier } from 'motion-utils'
import type { DialogRect, TriggerGeometry } from './anchored-position.js'

export type Geometry = {
  panel: DialogRect
  placement?: DialogRect
  trigger?: TriggerGeometry
}

const travelDuration = 0.6
const maskDuration = 0.22
const openingFade = { start: 0.04, end: 0.18 }
const closingFade = { start: 0.15, end: 0.33 }
const interruptedCloseSpeed = 0.6
const keyframeStep = 0.004
const buttonBlur = 3
const panelBlur = 6
const cubicOut = (value: number) => 1 - (1 - value) ** 3
const quadraticInOut = (value: number) => value < 0.5 ? 2 * value ** 2 : 1 - 2 * (1 - value) ** 2

// The original Bézier path joins at (0.3, 0.8). Normalize each segment for Motion.
const travelEase = interpolate([0, 0.3, 1], [0, 0.8, 1], {
  ease: [
    cubicBezier(0.305 / 0.3, 0.206 / 0.8, 0.116 / 0.3, 0.567 / 0.8),
    cubicBezier((0.394 - 0.3) / 0.7, (0.921 - 0.8) / 0.2, (0.491 - 0.3) / 0.7, 1),
  ],
})
const appearanceEase = cubicBezier(0.56, 0.27, 0, 1)
const closingBlurEase = cubicBezier(0.37, 0.35, 0, 1)

type Pose = { x: number; y: number; scaleX: number; scaleY: number }
const rest: Pose = { x: 0, y: 0, scaleX: 1, scaleY: 1 }

export function fitTo(bounds: DialogRect, target: DialogRect): Pose {
  return {
    x: target.left + target.width / 2 - bounds.left - bounds.width / 2,
    y: target.top + target.height / 2 - bounds.top - bounds.height / 2,
    scaleX: bounds.width ? target.width / bounds.width : 1,
    scaleY: bounds.height ? target.height / bounds.height : 1,
  }
}

function transform({ x, y, scaleX, scaleY }: Pose) {
  return `translate3d(${x}px, ${y}px, 0) scale(${scaleX}, ${scaleY})`
}

export function readAppearance(element: HTMLElement, blur: number) {
  return { rect: element.getBoundingClientRect(), opacity: Number(getComputedStyle(element).opacity), blur }
}

type Appearance = { pose: Pose; opacity: number; blur: number }
export type DialogFrame = { panel: Appearance; backdrop: number; button?: Appearance }
type DialogTimeline = {
  opening: boolean
  duration: number
  travels: boolean
  geometry: Geometry
  panel: HTMLDivElement
  panelFilter: string
  backdrop: HTMLDivElement
  button?: HTMLDivElement
  sample: (time: number) => DialogFrame
}

type Offset = { x: number; y: number }
type Translation = {
  animation: Animation
  to: Offset
}
type ExitTracking = {
  panel?: Translation
  button?: Translation
  fade?: Animation
  hidden?: boolean
  timing: () => KeyframeAnimationOptions
  startTime: () => number | null
}
export type ActiveTransition = {
  timeline: DialogTimeline
  effects: Animation[]
  exit?: ExitTracking
  sample: (time: number) => DialogFrame
  time: () => number
  remaining: () => number
}

export function centerOffset(bounds: DialogRect, target: DialogRect): Offset {
  return {
    x: (target.left + target.right - bounds.left - bounds.right) / 2,
    y: (target.top + target.bottom - bounds.top - bounds.bottom) / 2,
  }
}

function translate(offset: Offset, weight = 1) {
  return `${offset.x * weight}px ${offset.y * weight}px`
}

export function followTranslation(
  element: HTMLElement,
  previous: Translation | undefined,
  to: Offset,
  exit: ExitTracking,
  remaining: number,
  weight: number,
) {
  const oldTarget = previous?.to ?? rest
  if (oldTarget.x === to.x && oldTarget.y === to.y) return previous

  const timing = exit.timing()
  const keyframes = [
    { translate: timing.easing ? '0px 0px' : translate(to, weight) },
    { translate: translate(to) },
  ]

  if (previous) {
    const effect = previous.animation.effect as KeyframeEffect
    effect.setKeyframes(keyframes)
    if (!timing.easing) {
      effect.updateTiming({ duration: remaining })
      previous.animation.currentTime = 0
    }
    previous.to = to
    return previous
  }
  const correction = element.animate(keyframes, timing.easing ? timing : { duration: remaining, fill: 'both' })
  if (timing.easing) {
    const startTime = exit.startTime()
    if (startTime === null) correction.currentTime = Number(timing.duration) - remaining
    else correction.startTime = startTime
  }
  return { animation: correction, to }
}

export function anchorWeight(timeline: DialogTimeline, time: number) {
  const progress = progressAt(time, 0, travelDuration, travelEase)
  return timeline.opening ? 1 - progress : progress
}

export function fadeExitTarget(exit: ExitTracking, layer: HTMLElement | null, hidden: boolean, remaining: number) {
  if (!layer || (exit.hidden ?? false) === hidden) return

  const opacity = Number(getComputedStyle(layer).opacity)
  exit.fade?.cancel()
  exit.hidden = hidden
  exit.fade = layer.animate([{ opacity }, { opacity: hidden ? 0 : 1 }], {
    duration: Math.min(remaining, 80), fill: 'both',
  })
}

function progressAt(time: number, start: number, end: number, ease: (value: number) => number) {
  return ease(clamp(0, 1, (time - start) / (end - start)))
}

function blurFilter(radius: number, base = 'none') {
  if (!radius) return base
  const blur = `blur(${radius}px)`
  return base === 'none' ? blur : `${base} ${blur}`
}

export function createTimeline(
  opening: boolean,
  surface: HTMLDivElement,
  mask: HTMLDivElement,
  geometry: Geometry,
  button?: HTMLDivElement,
): DialogTimeline {
  const bounds = geometry.trigger?.visible
  const travel = bounds && geometry.panel.width && geometry.panel.height ? fitTo(geometry.panel, bounds) : undefined
  const { opacity: surfaceOpacity, filter: panelFilter } = getComputedStyle(surface)
  const maskOpacity = Number(getComputedStyle(mask).opacity)
  const fade = opening ? openingFade : closingFade
  const duration = travel ? (!opening && !button ? 0.7 : travelDuration) : maskDuration

  return {
    opening, duration, travels: !!travel, geometry, panel: surface, panelFilter, backdrop: mask, button,
    sample(time) {
      const maskFade = progressAt(time, 0, maskDuration, quadraticInOut)
      const backdrop = maskOpacity * (opening ? maskFade : 1 - maskFade)
      if (!travel) {
        return {
          panel: { pose: rest, opacity: Number(surfaceOpacity) * (opening ? maskFade : 1 - maskFade), blur: 0 },
          backdrop,
          button: button && { pose: rest, opacity: 0, blur: 0 },
        }
      }

      const progress = progressAt(time, 0, travelDuration, travelEase)
      const fit = opening ? 1 - progress : progress
      const crossfade = progressAt(time, fade.start, fade.end, quadraticInOut)
      const scaleX = 1 + (travel.scaleX - 1) * fit
      const scaleY = 1 + (travel.scaleY - 1) * fit
      const surfaceBlur = opening ? 1 - progressAt(time, 0, openingFade.end, appearanceEase)
        : progressAt(time, closingFade.start, closingFade.end, closingBlurEase)
      const surfaceFade = button ? (opening ? crossfade : 1 - crossfade)
        : (opening ? 1 : 1 - progressAt(time, 0, duration, appearanceEase))
      const panel = {
        pose: { x: travel.x * fit, y: travel.y * fit, scaleX, scaleY },
        opacity: Number(surfaceOpacity) * surfaceFade,
        blur: surfaceBlur * panelBlur,
      }
      if (!button) return { panel, backdrop }

      const emphasis = opening ? progressAt(time, 0, openingFade.end, cubicOut) : 1 - crossfade
      const scale = 1 + 0.1 * emphasis
      const buttonProgress = opening ? progress : 1 - progress
      return {
        panel, backdrop,
        button: {
          pose: { x: -travel.x * buttonProgress, y: -travel.y * buttonProgress, scaleX: scale, scaleY: scale },
          opacity: opening ? 1 - crossfade : crossfade,
          blur: emphasis * buttonBlur,
        },
      }
    },
  }
}

function continueAppearance(frame: Appearance, start: Appearance, visible: Appearance, weight: number): Appearance {
  return {
    pose: {
      x: frame.pose.x + (visible.pose.x - start.pose.x) * weight,
      y: frame.pose.y + (visible.pose.y - start.pose.y) * weight,
      scaleX: frame.pose.scaleX * (1 + (visible.pose.scaleX / start.pose.scaleX - 1) * weight),
      scaleY: frame.pose.scaleY * (1 + (visible.pose.scaleY / start.pose.scaleY - 1) * weight),
    },
    opacity: clamp(0, 1, frame.opacity + (visible.opacity - start.opacity) * weight),
    blur: Math.max(0, frame.blur + (visible.blur - start.blur) * weight),
  }
}

export function playTimeline(timeline: DialogTimeline, from: number, opening: boolean, initial?: DialogFrame) {
  const to = opening === timeline.opening ? timeline.duration : 0
  const span = Math.abs(to - from)
  const interruptedClose = timeline.opening && !opening
  const duration = span / (interruptedClose ? interruptedCloseSpeed : 1)
  if (!duration) return

  // Sample the motion once in timeline order, including the exact phase boundaries.
  const steps = Math.ceil(span / keyframeStep)
  const points = new Set([from, to])
  for (let index = 1; index < steps; index++) points.add(from + (to - from) * index / steps)
  const boundaries = [openingFade.start, openingFade.end, closingFade.start, closingFade.end,
    maskDuration, travelDuration]
  for (const time of boundaries) {
    if (time > Math.min(from, to) && time < Math.max(from, to)) points.add(time)
  }
  const direction = Math.sign(to - from)
  const ordered = [...points].sort((a, b) => (a - b) * direction)
  const offsets = ordered.map(time => {
    const progress = clamp(0, 1, (time - from) / (to - from))
    // Invert cubic-out so the interrupted close can still run as native keyframes.
    return interruptedClose ? 1 - Math.cbrt(1 - progress) : progress
  })
  const start = initial && timeline.sample(from)
  function sample(time: number): DialogFrame {
    const frame = timeline.sample(time)
    if (!initial || !start) return frame

    // Blend any change in bounds out over the remaining path.
    const weight = 1 - Math.abs(time - from) / span
    return {
      panel: continueAppearance(frame.panel, start.panel, initial.panel, weight),
      backdrop: clamp(0, 1, frame.backdrop + (initial.backdrop - start.backdrop) * weight),
      button: frame.button && start.button && initial.button
        ? continueAppearance(frame.button, start.button, initial.button, weight)
        : frame.button,
    }
  }
  const frames = ordered.map(sample)
  const options: KeyframeAnimationOptions = { duration: duration * 1000, fill: 'both' }
  const panelEffect = timeline.panel.animate({
    offset: offsets,
    opacity: frames.map(frame => frame.panel.opacity),
    ...(timeline.travels || initial ? {
      transform: frames.map(frame => transform(frame.panel.pose)),
      filter: frames.map(frame => blurFilter(frame.panel.blur, timeline.panelFilter)),
    } : {}),
  }, options)
  const effects = [
    panelEffect,
    timeline.backdrop.animate({ offset: offsets, opacity: frames.map(frame => frame.backdrop) }, options),
  ]
  if (timeline.button) {
    const buttonFrames = frames.flatMap(frame => frame.button ? [frame.button] : [])
    effects.push(timeline.button.animate({
      offset: offsets,
      transform: buttonFrames.map(frame => transform(frame.pose)),
      opacity: buttonFrames.map(frame => frame.opacity),
      filter: buttonFrames.map(frame => blurFilter(frame.blur)),
    }, options))
  }

  const elapsed = () => panelEffect.playState === 'finished' ? duration : Number(panelEffect.currentTime) / 1000
  let exitTiming: KeyframeAnimationOptions | undefined
  return {
    timeline, effects, sample,
    exit: !opening && timeline.travels ? {
      timing() {
        if (!exitTiming) {
          exitTiming = { duration: duration * 1000, fill: 'both' }
          // Use the same clock and sampled easing as the morph. Scroll only changes the endpoint.
          if (CSS.supports('animation-timing-function', 'linear(0, 1)')) {
            const stops = ordered.map((time, i) => `${anchorWeight(timeline, time).toFixed(6)} ${(offsets[i] * 100).toFixed(5)}%`)
            exitTiming.easing = `linear(${stops.join(', ')})`
          }
        }
        return exitTiming
      },
      startTime: () => typeof panelEffect.startTime === 'number' ? panelEffect.startTime : null,
    } : undefined,
    time() {
      const progress = clamp(0, 1, elapsed() / duration)
      return from + (to - from) * (interruptedClose ? cubicOut(progress) : progress)
    },
    remaining: () => Math.max(0, (duration - elapsed()) * 1000),
  } satisfies ActiveTransition
}

