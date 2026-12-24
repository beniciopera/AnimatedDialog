<script setup lang="ts">
import { shallowRef } from 'vue'
import type { PreferredDirection } from '../../src/vue/index.js'
import { directions, examples } from '../examples.js'
import Scenario from './Scenario.vue'

const dismissableMask = shallowRef(false)
const closeOnEscape = shallowRef(true)
const highPerformance = shallowRef(false)
const preferredDirection = shallowRef<PreferredDirection>('auto')
</script>

<template>
  <main>
    <header class="playground-header">
      <p>Vue playground</p>
      <h1>AnimatedDialog</h1>
    </header>
    <div class="controls">
      <label>
        Preferred direction
        <select v-model="preferredDirection">
          <option v-for="direction in directions" :key="direction" :value="direction">{{ direction }}</option>
        </select>
      </label>
      <label>
        <input v-model="dismissableMask" type="checkbox">
        Backdrop dismisses
      </label>
      <label>
        <input v-model="closeOnEscape" type="checkbox">
        Escape dismisses
      </label>
      <label>
        <input v-model="highPerformance" type="checkbox">
        High performance
      </label>
    </div>
    <Scenario
      v-for="example in examples"
      :key="example.id"
      :example="example"
      :preferred-direction="preferredDirection"
      :dismissable-mask="dismissableMask"
      :close-on-escape="closeOnEscape"
      :high-performance="highPerformance"
    />
  </main>
</template>
