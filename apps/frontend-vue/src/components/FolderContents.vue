<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { useExplorerStore } from '@/stores/explorer'
import type { FolderItem } from '@/types'
import ContextMenu from './ContextMenu.vue'
import ConfirmModal from './ConfirmModal.vue'

interface ContentItem {
  id: string
  name: string
  type: 'folder' | 'file'
  size?: number
  modifiedAt?: string
  childrenCount?: number
  parentId?: string | null
}

const store = useExplorerStore()
const selectedId = computed(() => store.selectedId)

const contents = ref<ContentItem[]>([]) // mixture of folders and files
const loading = ref(false)

const currentPath = computed(() => {
  if (!selectedId.value) return '/'
  const node = store.findNodeById(selectedId.value)
  return node ? buildPath(node) : '/'
})

function buildPath(node: FolderItem) {
  const parts: string[] = []
  let cur: FolderItem | undefined = node
  while (cur) {
    parts.unshift(cur.name)
    if (!cur.parentId) break
    cur = store.foldersFlat.find((f) => f.id === cur!.parentId)
  }
  return '/' + parts.join('/')
}

async function loadContents(folderId: string | null) {
  if (!folderId) {
    contents.value = []
    return
  }
  loading.value = true
  try {
    // For now, use dummy data from the store
    // In a real app, this would be an API call
    await new Promise((resolve) => setTimeout(resolve, 300)) // Simulate network delay

    // Get subfolders from the store
    const subfolders = store.foldersFlat.filter((f) => f.parentId === folderId)

    // Create some dummy files for demonstration
    const dummyFiles: ContentItem[] = [
      {
        id: `file-${folderId}-1`,
        name: 'Document.txt',
        type: 'file',
        size: 1024,
        modifiedAt: new Date().toISOString(),
      },
      {
        id: `file-${folderId}-2`,
        name: 'Image.jpg',
        type: 'file',
        size: 2048,
        modifiedAt: new Date().toISOString(),
      },
      {
        id: `file-${folderId}-3`,
        name: 'Presentation.pptx',
        type: 'file',
        size: 5120,
        modifiedAt: new Date().toISOString(),
      },
    ]

    // Combine folders and files
    contents.value = [
      ...subfolders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        type: 'folder' as const,
        childrenCount: folder.childrenCount,
        parentId: folder.parentId,
      })),
      ...dummyFiles,
    ]
  } finally {
    loading.value = false
  }
}

watch(
  selectedId,
  (id) => {
    loadContents(id)
  },
  { immediate: true },
)

function onItemDoubleClick(item: ContentItem) {
  if (item.type === 'folder') {
    // expand and select in left tree
    store.toggleExpand(item.id)
    store.selectFolder(item.id)
    store.setFocus(item.id)
  } else {
    // file open placeholder
    alert('Open file: ' + item.name)
  }
}

function onSelect(item: ContentItem) {
  // select in UI (files don't change left panel selection)
  if (item.type === 'folder') {
    store.selectFolder(item.id)
    store.setFocus(item.id)
  }
}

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

const menu = ref({ visible: false, x: 0, y: 0, target: null as any })
const confirm = ref({ show: false, id: null as string | null, name: '', message: '' })

function openItemContext(e: MouseEvent, item: any) {
  e.preventDefault()
  menu.value = { visible: true, x: e.clientX, y: e.clientY, target: item }
}

function onItemMenuAction({ action, targetId }: any) {
  menu.value.visible = false
  if (action === 'open') onItemDoubleClick(menu.value.target)
  else if (action === 'new') store.createFolderUnder(selectedId.value || null)
  else if (action === 'rename') store.startRenameItem(menu.value.target)
  else if (action === 'delete') {
    confirm.value = {
      show: true,
      id: menu.value.target.id,
      name: menu.value.target.name,
      message: `Delete "${menu.value.target.name}"?`,
    }
  }
}

function onConfirmDelete() {
  if (!confirm.value.id) return
  store.deleteItem(confirm.value.id)
  confirm.value = { show: false, id: null, name: '', message: '' }
}
</script>

<template>
  <div>
    <div class="mb-4 p-2 bg-gray-100 rounded text-sm font-mono">
      {{ currentPath }}
    </div>

    <div v-if="loading" class="flex justify-center items-center p-8">
      <div class="text-gray-500">Loading...</div>
    </div>
    <div v-else class="space-y-1">
      <div
        v-for="item in contents"
        :key="item.id"
        class="flex items-center gap-3 p-2 rounded hover:bg-gray-100 cursor-pointer"
        @dblclick="onItemDoubleClick(item)"
        @click="onSelect(item)"
      >
        <svg
          v-if="item.type === 'folder'"
          class="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        </svg>
        <svg
          v-else
          class="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        </svg>
        <div class="flex-1 min-w-0">
          <div class="font-medium truncate">{{ item.name }}</div>
          <div class="text-xs text-slate-500">
            {{
              item.type === 'file' ? formatBytes(item.size) : (item.childrenCount ?? 0) + ' items'
            }}
          </div>
        </div>
        <div class="text-xs text-slate-400">
          {{ item.modifiedAt ? new Date(item.modifiedAt).toLocaleString() : '' }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
