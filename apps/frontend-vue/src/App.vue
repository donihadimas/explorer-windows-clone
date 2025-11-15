<script setup lang="ts">
import FolderTree from './components/FolderTree.vue'
import FolderContents from './components/FolderContents.vue'
</script>

<template>
  <div class="h-screen grid grid-cols-1 lg:grid-cols-2">
    <div class="border-r h-full">
      <div class="p-3">
        <h2 class="text-lg font-semibold mb-2">Folders</h2>
        <FolderTree />
      </div>
    </div>

    <div class="p-6 h-full overflow-auto">
      <h2 class="text-lg font-semibold mb-2">Contents</h2>
      <FolderContents />
    </div>
  </div>
</template>

<style scoped></style>
