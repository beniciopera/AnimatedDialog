export const filtersVueSnippet = `<script setup lang="ts">
// pnpm dlx shadcn-vue@latest add button checkbox field
// pnpm add @lucide/vue
import { computed, ref, shallowRef, useId } from 'vue'
import { ListFilterIcon } from '@lucide/vue'
import { AnimatedButton, AnimatedDialog } from 'animated-dialog-vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import 'animated-dialog-vue/style.css'

const statuses = ['Open', 'In progress', 'Closed']
const dialogStyle = {
  '--animated-dialog-width': '20rem',
  '--animated-dialog-header-padding': '1.25rem 1.25rem 0',
  '--animated-dialog-body-padding': '0 1.25rem 1.25rem',
  '--animated-dialog-section-gap': '0.75rem',
}

const trigger = useId()
const dialog = useId()
const open = ref(false)
const applied = shallowRef<string[]>([])
const draft = shallowRef<string[]>([])
const count = computed(() => applied.value.length)

function onOpenChange(next: boolean) {
  if (next) {
    draft.value = applied.value
  }
  open.value = next
}

function setStatus(status: string, checked: boolean | 'indeterminate') {
  draft.value = checked === true
    ? [...draft.value, status]
    : draft.value.filter(value => value !== status)
}

function apply() {
  applied.value = draft.value
  onOpenChange(false)
}
</script>

<template>
  <AnimatedButton :id="trigger" :dialog-id="dialog" :open="open" @update:open="onOpenChange">
    <Button>
      <ListFilterIcon data-icon="inline-start" />
      Filters <span v-if="count" class="tabular-nums">({{ count }})</span>
    </Button>
  </AnimatedButton>
  <AnimatedDialog
    :id="dialog"
    :trigger-id="trigger"
    :open="open"
    header="Filters"
    position="anchored"
    preferred-direction="left"
    dismissable-mask
    :style="dialogStyle"
    @update:open="onOpenChange"
  >
    <form class="grid gap-4" @submit.prevent="apply">
      <FieldSet class="m-0 min-w-0 border-0 p-0">
        <FieldLegend variant="label" class="px-0">Status</FieldLegend>
        <div class="grid gap-2">
          <label
            v-for="(status, index) in statuses"
            :key="status"
            :for="dialog + '-status-' + index"
            class="flex min-h-11 cursor-pointer items-center justify-between gap-2.5 rounded-lg border border-border bg-secondary/60 px-3 text-sm font-medium transition-colors select-none hover:bg-muted has-[[aria-checked=true]]:border-primary/30 has-[[aria-checked=true]]:bg-primary/10"
          >
            <span :id="dialog + '-status-' + index + '-label'">{{ status }}</span>
            <Checkbox
              :id="dialog + '-status-' + index"
              :aria-labelledby="dialog + '-status-' + index + '-label'"
              :model-value="draft.includes(status)"
              @update:model-value="setStatus(status, $event)"
            />
          </label>
        </div>
      </FieldSet>
      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <Button type="button" variant="ghost" :disabled="!draft.length" @click="draft = []">
          Reset
        </Button>
        <Button type="submit">Apply filters</Button>
      </div>
    </form>
  </AnimatedDialog>
</template>`
