<script lang="ts" setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps<{
  x: number
  y: number
  visible: boolean
  targetId?: string | null
}>()

const emit = defineEmits(['action', 'close'])

// Reference to the context menu element
const contextMenuRef = ref<HTMLElement | null>(null)

const style = computed(() => ({ position: 'absolute' as const, left: props.x + 'px', top: props.y + 'px' }))

function on(action: string) {
  emit('action', { action, targetId: props.targetId })
  emit('close')
}

function close() {
  emit('close')
}

// Manual click outside handling
function handleClickOutside(event: Event) {
  // Check if the click is outside the context menu
  if (contextMenuRef.value && !contextMenuRef.value.contains(event.target as Node)) {
    close()
  }
}

// Add event listener when component is mounted
onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
})

// Remove event listener when component is unmounted
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside)
})
</script>

<template>
  <teleport to="body">
    <div
      v-if="visible"
      ref="contextMenuRef"
      :style="style"
      class="z-50 bg-white border rounded shadow p-1"
    >
      <button class="w-full text-left px-3 py-1 hover:bg-slate-100" @click="on('open')">
        Open
      </button>
      <button class="w-full text-left px-3 py-1 hover:bg-slate-100" @click="on('new')">
        New folder
      </button>
      <button class="w-full text-left px-3 py-1 hover:bg-slate-100" @click="on('rename')">
        Rename
      </button>
      <button
        class="w-full text-left px-3 py-1 hover:bg-slate-100 text-red-600"
        @click="on('delete')"
      >
        Delete
      </button>
    </div>
  </teleport>
</template>

<style scoped>
/* Click outside handling implemented manually */
</style>
