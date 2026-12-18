<script setup lang="ts">
import { ref, useId } from 'vue'
import { AnimatedButton, AnimatedDialog } from '../src/vue/index.js'
import './advanced-dialog.css'

const title = 'Mountain escape'
const subtitle = '3 days · 2 nights'
// Replace this path with your own image.
const image = '/valley.jpg'
const trigger = useId()!
const dialog = useId()!
const open = ref(false)
</script>

<template>
  <AnimatedButton :id="trigger" :dialog-id="dialog" v-model:open="open">
    <button type="button" class="advanced-card">
      <span class="advanced-card-content">
        <img class="advanced-image" :src="image" alt="" />
        <span class="advanced-card-caption">
          <span>
            <span class="advanced-title">{{ title }}</span>
            <span class="advanced-meta">{{ subtitle }}</span>
          </span>
          <svg
            class="advanced-open-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>
        </span>
      </span>
    </button>
  </AnimatedButton>

  <AnimatedDialog
    :id="dialog"
    :trigger-id="trigger"
    v-model:open="open"
    :aria-label="title"
    class="advanced-dialog"
    dismissable-mask
  >
    <template #content="{ close }">
      <img class="advanced-image" :src="image" alt="Blue mountain ranges" />
      <div class="advanced-dialog-content">
        <div class="advanced-heading">
          <div>
            <h2 class="advanced-title">{{ title }}</h2>
            <p class="advanced-meta">{{ subtitle }}</p>
          </div>
          <button type="button" class="advanced-close" aria-label="Close dialog" @click="close">×</button>
        </div>
        <p class="advanced-description">
          A quiet weekend away, with scenic hikes, mountain views and time to unwind.
        </p>
        <dl class="advanced-itinerary">
          <div><dt>Day 1</dt><dd>Arrive at the cabin</dd></div>
          <div><dt>Day 2</dt><dd>Hike to the viewpoint</dd></div>
          <div><dt>Day 3</dt><dd>Sunrise and return</dd></div>
        </dl>
      </div>
    </template>
  </AnimatedDialog>
</template>
