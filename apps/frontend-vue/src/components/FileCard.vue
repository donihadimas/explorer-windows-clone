<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'

interface ContentItem {
  id: string
  name: string
  type: 'folder' | 'file'
  size?: number
  modifiedAt?: string
  childrenCount?: number
  parentId?: string | null
}

defineProps<{ item: ContentItem }>()

const emit = defineEmits<{
  dblclick: []
  click: []
  contextmenu: [event: MouseEvent]
}>()

const isSelected = ref(false)

function formatBytes(n?: number) {
  if (!n) return ''
  if (n < 1024) return n + ' B'
  const units = ['KB', 'MB', 'GB', 'TB']
  let i = -1
  do {
    n = n / 1024
    i++
  } while (n >= 1024 && i < units.length - 1)
  return n.toFixed(1) + ' ' + units[i]
}

function handleContextMenu(event: MouseEvent) {
  event.preventDefault()
  emit('contextmenu', event)
}

// Handle keyboard selection
function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('click')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<template>
  <div
    class="p-3 border rounded-lg hover:shadow-md cursor-pointer flex flex-col items-start gap-2 transition-all duration-150 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
    @dblclick="$emit('dblclick')"
    @click="$emit('click')"
    @contextmenu="handleContextMenu"
    role="listitem"
    :aria-label="`${item.name} ${item.type}`"
    :aria-selected="isSelected"
    tabindex="0"
  >
    <div class="w-full flex items-center gap-2">
      <svg
        v-if="item.type === 'folder'"
        class="w-8 h-8 text-blue-500"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
      </svg>
      <svg
        v-else
        class="w-8 h-8 text-gray-500"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
      </svg>
      <div class="flex-1 min-w-0">
        <div class="font-medium truncate">{{ item.name }}</div>
        <div class="text-xs text-slate-500">
          {{ item.type === 'file' ? formatBytes(item.size) : (item.childrenCount ?? 0) + ' items' }}
        </div>
      </div>
    </div>
    <div class="w-full text-xs text-slate-400 truncate">
      {{ item.modifiedAt ? new Date(item.modifiedAt).toLocaleString() : '' }}
    </div>
  </div>
</template>

<style scoped>
/* Add focus and selection styles */
div:focus {
  outline: none;
}
</style>
