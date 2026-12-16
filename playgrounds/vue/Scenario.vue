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
}>()

const open = shallowRef(false)
</script>

<template>
  <section class="example" :aria-labelledby="`${example.id}-name`">
    <div>
      <h2 :id="`${example.id}-name`">{{ example.name }}</h2>
      <p>{{ example.description }}</p>
    </div>
    <button
      v-if="example.id === 'custom'"
      :id="`${example.id}-trigger`"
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
      v-model:open="open"
      class="example-dialog"
      :trigger-id="`${example.id}-trigger`"
      :position="example.id === 'anchored' ? 'anchored' : 'centered'"
      :preferred-direction="preferredDirection"
      :dismissable-mask="dismissableMask"
      :close-on-escape="closeOnEscape"
    >
      <template #title>{{ example.name }} dialog</template>
      <p>{{ example.content }}</p>
    </AnimatedDialog>
  </section>
</template>
