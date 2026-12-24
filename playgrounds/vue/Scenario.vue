<script setup lang="ts">
import { shallowRef } from 'vue'
import { AnimatedButton, AnimatedDialog } from '../../src/vue/index.js'
import type { PreferredDirection } from '../../src/vue/index.js'
import type { Example } from '../examples.js'

const { example } = defineProps<{
  example: Example
  preferredDirection: PreferredDirection
  dismissableMask: boolean
  closeOnEscape: boolean
  highPerformance: boolean
}>()

const open = shallowRef(false)

function setOpen(value: boolean) {
  open.value = value
}
</script>

<template>
  <section class="example" :aria-labelledby="`${example.id}-name`">
    <div>
      <h2 :id="`${example.id}-name`">{{ example.name }}</h2>
      <p>{{ example.description }}</p>
    </div>
    <button
      v-if="example.id === 'custom' || example.id === 'standalone'"
      :id="example.id === 'custom' ? `${example.id}-trigger` : undefined"
      class="demo-button"
      type="button"
      aria-haspopup="dialog"
      :aria-controls="`${example.id}-dialog`"
      @click="open = true"
    >Open</button>
    <AnimatedButton v-else :id="`${example.id}-trigger`" v-model:open="open" :dialog-id="`${example.id}-dialog`">
      <button class="demo-button">Open</button>
    </AnimatedButton>
    <AnimatedDialog
      :id="`${example.id}-dialog`"
      v-bind="example.id === 'anchored' ? { visible: open, 'onUpdate:visible': setOpen } : { open, 'onUpdate:open': setOpen }"
      class="example-dialog"
      :trigger-id="example.id === 'standalone' ? undefined : `${example.id}-trigger`"
      :animated="example.id !== 'standalone'"
      :position="example.id === 'anchored' ? 'anchored' : 'centered'"
      :header="example.id === 'anchored' ? `${example.name} dialog` : undefined"
      :preferred-direction="preferredDirection"
      :dismissable-mask="dismissableMask"
      :close-on-escape="closeOnEscape"
      :high-performance="highPerformance"
    >
      <template v-if="example.id !== 'anchored'" #title>{{ example.name }} dialog</template>
      <p>{{ example.content }}</p>
      <template v-if="example.id !== 'custom'" #footer="{ close }">
        <button type="button" @click="close">Done</button>
      </template>
    </AnimatedDialog>
  </section>
</template>
