<script setup lang="ts">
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

import { Comment, cloneVNode, computed, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import type { FunctionalComponent, VNode } from 'vue'
import { canActivateButton } from '../core/button.js'
import { createDialogController } from '../core/dialog.js'
import type { CloseAction, DialogPosition, PreferredDirection } from '../core/dialog.js'

const props = withDefaults(defineProps<{
  triggerId?: string
  animated?: boolean
  highPerformance?: boolean
  open?: boolean
  visible?: boolean
  position?: DialogPosition
  preferredDirection?: PreferredDirection
  closeOnEscape?: boolean
  dismissableMask?: boolean
  header?: string
  showHeader?: boolean
  closable?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
}>(), {
  animated: true,
  open: undefined,
  visible: undefined,
  position: 'centered',
  preferredDirection: 'auto',
  closeOnEscape: true,
  dismissableMask: false,
  showHeader: true,
  closable: true,
})
const emit = defineEmits<{
  'update:open': [open: boolean]
  'update:visible': [visible: boolean]
}>()
const isOpen = computed(() => props.open ?? props.visible ?? false)
const slots = defineSlots<{
  default?(props: CloseAction): unknown
  content?(props: CloseAction): unknown
  header?(props: CloseAction): unknown
  title?(): unknown
  description?(): unknown
  actions?(): unknown
  close?(props: CloseAction): VNode[]
  body?(props: CloseAction): unknown
  footer?(props: CloseAction): unknown
}>()

const id = useId()
const titleId = `${id}-title`
const descriptionId = `${id}-description`

function hasTitle() {
  return slots.title || props.header
}

function rendersHeader() {
  return props.showHeader && !slots.content &&
    (slots.header || hasTitle() || slots.description || slots.actions || (props.closable && (slots.close || slots.body || slots.footer)))
}

function usesGeneratedLabels() {
  return !rendersHeader() || !slots.header
}

const CloseTrigger: FunctionalComponent<{ render: (props: CloseAction) => VNode[] }> = ({ render }) => {
  const children = render({ close }).filter(child => child.type !== Comment)
  const [button] = children
  if (children.length !== 1 || !button) return children

  return cloneVNode(button, {
    type: button.props?.type ?? 'button',
    onClick: (event: MouseEvent) => {
      if (canActivateButton(event.currentTarget, event.defaultPrevented)) close()
    },
  })
}

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const panelLayer = useTemplateRef<HTMLDivElement>('panelLayer')
const panelMotion = useTemplateRef<HTMLDivElement>('panelMotion')
const panel = useTemplateRef<HTMLDivElement>('panel')
const backdrop = useTemplateRef<HTMLDivElement>('backdrop')
const buttonLayer = useTemplateRef<HTMLDivElement>('buttonLayer')
const positionMetrics = useTemplateRef<HTMLDivElement>('positionMetrics')

let controller: ReturnType<typeof createDialogController> | undefined

function setOpen(value: boolean) {
  if (props.open !== undefined) emit('update:open', value)
  else emit('update:visible', value)
}

function close() {
  setOpen(false)
}

onMounted(() => {
  if (!dialog.value || !panelLayer.value || !panelMotion.value || !panel.value ||
    !backdrop.value || !buttonLayer.value || !positionMetrics.value) return

  const mounted = createDialogController({
    dialog: dialog.value,
    panelLayer: panelLayer.value,
    panelMotion: panelMotion.value,
    panel: panel.value,
    backdrop: backdrop.value,
    buttonLayer: buttonLayer.value,
    metrics: positionMetrics.value,
  })
  controller = mounted
  watch(
    () => ({
      open: isOpen.value,
      triggerId: props.triggerId,
      animated: props.animated,
      highPerformance: props.highPerformance,
      position: props.position,
      preferredDirection: props.preferredDirection,
      closeOnEscape: props.closeOnEscape,
      dismissableMask: props.dismissableMask,
    }),
    (options) => mounted.update({ ...options, onOpenChange: setOpen }),
    { immediate: true, flush: 'post' },
  )
})

onBeforeUnmount(() => controller?.destroy())
</script>

<template>
  <dialog
    ref="dialog"
    class="animated-dialog"
    :aria-label="props.ariaLabel"
    :aria-labelledby="props.ariaLabelledby ?? (props.ariaLabel == null && hasTitle() && usesGeneratedLabels() ? titleId : undefined)"
    :aria-describedby="props.ariaDescribedby ?? (slots.description && usesGeneratedLabels() ? descriptionId : undefined)"
  >
    <div ref="panelLayer" class="animated-dialog__layer">
      <div ref="panelMotion">
        <div ref="panel" class="animated-dialog__panel">
          <div v-if="!rendersHeader() && (hasTitle() || slots.description)" class="animated-dialog__visually-hidden">
            <h2 v-if="hasTitle()" :id="titleId" data-slot="title"><slot name="title">{{ props.header }}</slot></h2>
            <p v-if="slots.description" :id="descriptionId" data-slot="description"><slot name="description" /></p>
          </div>

          <div v-if="rendersHeader()" class="animated-dialog__section animated-dialog__header" data-slot="header">
            <slot name="header" :close="close">
              <div v-if="hasTitle() || slots.description" class="animated-dialog__heading">
                <h2 v-if="hasTitle()" :id="titleId" data-slot="title"><slot name="title">{{ props.header }}</slot></h2>
                <p v-if="slots.description" :id="descriptionId" data-slot="description"><slot name="description" /></p>
              </div>
              <slot name="actions" />
              <template v-if="props.closable">
                <CloseTrigger v-if="slots.close" :render="slots.close" />
                <button v-else class="animated-dialog__close" type="button" aria-label="Close dialog" @click="close">
                  <span aria-hidden="true">×</span>
                </button>
              </template>
            </slot>
          </div>

          <div v-if="slots.content" class="animated-dialog__section" data-slot="body" data-custom-content>
            <slot name="content" :close="close" />
          </div>
          <div v-else-if="slots.body || slots.default" class="animated-dialog__section" data-slot="body">
            <slot name="body" :close="close"><slot :close="close" /></slot>
          </div>

          <div v-if="!slots.content && slots.footer" class="animated-dialog__section" data-slot="footer">
            <slot name="footer" :close="close" />
          </div>
        </div>
      </div>
    </div>
    <div ref="backdrop" class="animated-dialog__backdrop" aria-hidden="true"></div>
    <div ref="buttonLayer" class="animated-dialog__button-layer" aria-hidden="true" inert></div>
    <div ref="positionMetrics" class="animated-dialog__position-metrics" aria-hidden="true" inert></div>
  </dialog>
</template>
