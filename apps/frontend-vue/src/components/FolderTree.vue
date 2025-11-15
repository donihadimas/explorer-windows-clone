<script lang="ts" setup>
import { useExplorerStore } from '@/stores/explorer'
import { computed, onMounted } from 'vue'
import FolderNodeRow from './FolderNodeRow.vue'

const store = useExplorerStore()
const treeRoots = computed(() => store.treeRoots)

onMounted(async () => {
  await store.loadInitialTree()
  // Focus the first node after initial load
  if (treeRoots.value.length > 0 && treeRoots.value[0]) {
    store.setFocus(treeRoots.value[0].id)
  }
})

// keyboard navigation handlers
function onKeyDown(e: KeyboardEvent) {
  store.handleTreeKeydown(e)
}
</script>

<template>
  <div
    class="h-full overflow-auto select-none p-2 folder-tree-container"
    role="tree"
    aria-label="Folders"
    @keydown="onKeyDown"
    tabindex="0"
  >
    <template v-for="node in treeRoots" :key="node.id">
      <FolderNodeRow :node="node" :depth="1" />
    </template>
  </div>
</template>

<style scoped>
.folder-tree-container {
  outline: none;
}
/* optional small styling */
</style>
