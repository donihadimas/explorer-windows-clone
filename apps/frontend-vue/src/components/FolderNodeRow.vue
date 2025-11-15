<script lang="ts" setup>
import { computed, ref } from 'vue'
import type { FolderNode } from '@/types'
import { useExplorerStore } from '@/stores/explorer'

interface MenuActionPayload {
  action: 'open' | 'new' | 'rename' | 'delete'
  targetId: string
}

const props = defineProps<{
  node: FolderNode
  depth: number
}>()

const store = useExplorerStore()

const isExpanded = computed(() => !!props.node.isExpanded)
const isLoading = computed(() => !!props.node.isLoading)
const isSelected = computed(() => store.selectedId === props.node.id)
const isFocused = computed(() => store.focusNodeId === props.node.id)
const hasChildren = computed(() => props.node.hasChildren ?? (props.node.children?.length ?? 0) > 0)

// Reactive variables for context menu and renaming
const menuX = ref(0)
const menuY = ref(0)
const menuVisible = ref(false)
const isRenaming = ref(false)
const tempName = ref('')

function toggleExpand(e?: MouseEvent) {
  e?.stopPropagation()
  store.toggleExpand(props.node.id)
}

function onClick(e?: MouseEvent) {
  e?.stopPropagation()
  store.selectFolder(props.node.id)
  store.setFocus(props.node.id)
}

function onDoubleClick(e?: MouseEvent) {
  e?.stopPropagation()
  // maybe open (same as select + load children)
  store.toggleExpand(props.node.id)
}

function openContext(e: MouseEvent) {
  menuX.value = e.clientX
  menuY.value = e.clientY
  menuVisible.value = true
}

function onMenuAction(payload: MenuActionPayload) {
  const { action, targetId } = payload
  if (action === 'open') {
    store.toggleExpand(targetId)
    store.selectFolder(targetId)
  } else if (action === 'new') {
    store.createFolderUnder(props.node.id)
  } else if (action === 'rename') {
    startRename()
  } else if (action === 'delete') {
    store.requestDelete(props.node.id, props.node.name)
  }
  menuVisible.value = false
}

function startRename() {
  isRenaming.value = true
  tempName.value = props.node.name
}
function cancelRename() {
  isRenaming.value = false
  tempName.value = props.node.name
}
async function commitRename(val: string) {
  isRenaming.value = false
  if (!val || val.trim() === '') return
  if (val === props.node.name) return
  await store.renameFolder(props.node.id, val.trim())
}
</script>

<template>
  <div>
    <div
      :class="[
        'flex items-center gap-2 py-1 px-2 rounded cursor-pointer',
        isSelected ? 'bg-sky-100 dark:bg-sky-800' : 'hover:bg-gray-100 dark:hover:bg-gray-800',
        isFocused ? 'ring-2 ring-offset-1 ring-sky-300' : '',
      ]"
      :style="{ paddingLeft: `${(props.depth - 1) * 12 + 8}px` }"
      role="treeitem"
      :aria-expanded="hasChildren ? isExpanded : undefined"
      :aria-selected="isSelected ? 'true' : 'false'"
      :aria-level="props.depth"
      :tabindex="isFocused ? 0 : -1"
      @click="onClick"
      @dblclick="onDoubleClick"
      @contextmenu.prevent="openContext($event)"
      @keydown.f2.prevent="startRename()"
    >
      <!-- Chevron -->
      <button
        v-if="hasChildren"
        class="w-5 h-5 flex items-center justify-center"
        @click.prevent="toggleExpand"
        aria-label="Toggle"
      >
        <svg
          :class="['transform transition-transform duration-150', isExpanded ? 'rotate-90' : '']"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
      </svg>

      <!-- <span class="truncate" style="min-width: 0">{{ props.node.name }}</span> -->
      <div class="flex-1 min-w-0">
        <RenameInput
          v-if="isRenaming"
          :modelValue="tempName"
          @commit="commitRename"
          @cancel="cancelRename"
          @update:modelValue="(v: string) => (tempName = v)"
        />
        <span v-else class="truncate">{{ props.node.name }}</span>
      </div>

      <div v-if="isLoading" class="ml-auto text-xs opacity-70">loading…</div>
      <div v-else-if="props.node.childrenCount" class="ml-auto text-xs opacity-60">
        {{ props.node.childrenCount }}
      </div>

      <ContextMenu
        v-if="menuVisible"
        :x="menuX"
        :y="menuY"
        :visible="menuVisible"
        :targetId="node.id"
        @action="onMenuAction"
        @close="menuVisible = false"
      />
    </div>

    <!-- children -->
    <div v-if="isExpanded && props.node.children?.length" role="group">
      <FolderNodeRow
        v-for="child in props.node.children"
        :key="child.id"
        :node="child"
        :depth="props.depth + 1"
      />
    </div>
  </div>
</template>

<style scoped>
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
