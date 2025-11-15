import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { FolderNode, FolderItem } from '@/types';
import { buildTreeFromFlat } from '@/utils/tree';
import api from '@/services/api';

export const useExplorerStore = defineStore('explorer', () => {
  const foldersFlat = ref<FolderItem[]>([]);
  const treeRoots = ref<FolderNode[]>([]);
  const selectedId = ref<string | null>(null);
  const focusNodeId = ref<string | null>(null);
  const loadingNodes = ref(new Set<string>());
  const renamingId = ref<string | null>(null);

  async function loadInitialTree() {
    // Dummy data for testing
    const dummyFolders: FolderItem[] = [
      // Root level folders
      { id: '1', name: 'Documents', parentId: null, hasChildren: true, childrenCount: 3 },
      { id: '2', name: 'Pictures', parentId: null, hasChildren: true, childrenCount: 2 },
      { id: '3', name: 'Music', parentId: null, hasChildren: true, childrenCount: 1 },
      { id: '4', name: 'Videos', parentId: null, hasChildren: false, childrenCount: 0 },

      // Documents subfolders
      { id: '5', name: 'Work', parentId: '1', hasChildren: true, childrenCount: 2 },
      { id: '6', name: 'Personal', parentId: '1', hasChildren: true, childrenCount: 1 },
      { id: '7', name: 'Projects', parentId: '1', hasChildren: false, childrenCount: 0 },

      // Work subfolders
      { id: '8', name: 'Reports', parentId: '5', hasChildren: false, childrenCount: 0 },
      { id: '9', name: 'Presentations', parentId: '5', hasChildren: false, childrenCount: 0 },

      // Personal subfolders
      { id: '10', name: 'Tax', parentId: '6', hasChildren: false, childrenCount: 0 },

      // Pictures subfolders
      { id: '11', name: 'Vacation', parentId: '2', hasChildren: true, childrenCount: 1 },
      { id: '12', name: 'Family', parentId: '2', hasChildren: false, childrenCount: 0 },

      // Vacation subfolders
      { id: '13', name: '2023', parentId: '11', hasChildren: false, childrenCount: 0 },

      // Music subfolders
      { id: '14', name: 'Rock', parentId: '3', hasChildren: false, childrenCount: 0 }
    ];

    foldersFlat.value = dummyFolders;
    treeRoots.value = buildTreeFromFlat(foldersFlat.value);
  }

  async function loadChildren(nodeId: string) {
    const node = findNodeById(nodeId);
    if (!node) return;
    if (node.children !== undefined) return; // already loaded
    loadingNodes.value.add(nodeId);
    node.isLoading = true;
    try {
      // Dummy data for children based on parent ID
      let children: FolderItem[] = [];

      // In a real app, this would be an API call
      // For now, we'll use the data that's already in foldersFlat
      children = foldersFlat.value.filter(f => f.parentId === nodeId);

      node.children = children.map(c => ({ ...c, children: c.hasChildren ? undefined : [] }));
      node.childrenCount = children.length;
    } finally {
      loadingNodes.value.delete(nodeId);
      node.isLoading = false;
    }
  }

  function toggleExpand(nodeId: string) {
    const node = findNodeById(nodeId);
    if (!node) return;
    if (node.isExpanded) {
      node.isExpanded = false;
    } else {
      node.isExpanded = true;
      // lazy load if needed
      if (node.children === undefined) loadChildren(nodeId);
    }
  }

  function selectFolder(nodeId: string) {
    selectedId.value = nodeId;
  }

  function setFocus(nodeId: string) {
    focusNodeId.value = nodeId;
  }

  function findNodeById(id: string): FolderNode | undefined {
    // BFS/DFS search on treeRoots
    const stack = [...treeRoots.value];
    while (stack.length) {
      const n = stack.shift()!;
      if (n.id === id) return n;
      if (n.children) stack.push(...n.children);
    }
    return undefined;
  }

  // Keyboard logic: compute visible nodes order and move focus
  function flattenVisible(): FolderNode[] {
    const out: FolderNode[] = [];
    function walk(nodes: FolderNode[]) {
      for (const n of nodes) {
        out.push(n);
        if (n.isExpanded && n.children) walk(n.children);
      }
    }
    walk(treeRoots.value);
    return out;
  }

  function handleTreeKeydown(e: KeyboardEvent) {
    const visible = flattenVisible();
    if (!visible.length) return;
    const idx = visible.findIndex(n => n.id === focusNodeId.value);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = Math.min((idx === -1 ? 0 : idx) + 1, visible.length - 1);
      const next = visible[nextIndex];
      if (next) setFocus(next.id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = Math.max((idx === -1 ? 0 : idx) - 1, 0);
      const prev = visible[prevIndex];
      if (prev) setFocus(prev.id);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nodeIndex = idx === -1 ? 0 : idx;
      const node = visible[nodeIndex];
      if (!node) return;
      if (node.hasChildren && !node.isExpanded) {
        toggleExpand(node.id);
      } else if (node.isExpanded && node.children?.length) {
        const firstChild = node.children[0];
        if (firstChild) setFocus(firstChild.id);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const node = visible[idx];
      if (!node) return;
      if (node.isExpanded) {
        toggleExpand(node.id);
      } else if (node.parentId) {
        setFocus(node.parentId);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const nodeIndex = idx === -1 ? 0 : idx;
      const node = visible[nodeIndex];
      if (!node) return;
      selectFolder(node.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (visible[0]) setFocus(visible[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      const lastIndex = visible.length - 1;
      if (visible[lastIndex]) setFocus(visible[lastIndex].id);
    }
  }

  // create folder under parentId, optimistic and then call API
  async function createFolderUnder(parentId: string | null) {
    const tempId = 'tmp_' + Math.random().toString(36).slice(2, 9);
    const node: FolderNode = {
      id: tempId,
      name: 'New folder',
      parentId,
      children: [],
      hasChildren: false,
      isExpanded: false
    };

    // insert into tree under parent (or root)
    if (!parentId) {
      treeRoots.value.push(node);
    } else {
      const parent = findNodeById(parentId);
      if (parent) {
        parent.children = parent.children ?? [];
        parent.children.push(node);
        parent.isExpanded = true;
      }
    }

    // focus & start rename via store events
    setTimeout(() => {
      setFocus(tempId);
      startRenameItem(tempId);
    }, 10);

    // call API
    try {
      const res = await api.post('/v1/folders', { parentId, name: 'New folder' });
      const real = res.data;
      // replace temp id with real node
      const tempNode = findNodeById(tempId);
      if (tempNode && real.id && real.name) {
        tempNode.id = real.id;
        tempNode.name = real.name;
      }
    } catch (err) {
      // revert
      removeNodeById(tempId);
      throw err;
    }
  }

  function startRenameItem(id: string) {
    renamingId.value = id;
  }

  async function renameFolder(id: string, newName: string) {
    const node = findNodeById(id);
    if (!node) return;
    const old = node.name;
    node.name = newName;
    try {
      await api.put(`/v1/folders/${id}`, { name: newName });
    } catch (err) {
      node.name = old; // rollback
      throw err;
    } finally {
      renamingId.value = null;
    }
  }

  async function deleteItem(id: string) {
    // remove locally first (optimistic)
    removeNodeById(id);
    try {
      await api.delete(`/v1/folders/${id}`);
    } catch {
      // ideally re-insert removed node; for simplicity, alert
      alert('Delete failed');
      // TODO: re-fetch tree
      await loadInitialTree();
    }
  }

  function requestDelete(id: string, name: string) {
    // simple confirm flow
    const ok = confirm(`Delete "${name}"?`);
    if (!ok) return;
    deleteItem(id);
  }

  function removeNodeById(id: string): boolean {
    // remove from treeRoots recursively
    function removeFrom(arr: FolderNode[]): boolean {
      const idx = arr.findIndex(n => n.id === id);
      if (idx !== -1) {
        arr.splice(idx, 1);
        return true;
      }
      for (const n of arr) {
        if (n.children && removeFrom(n.children)) return true;
      }
      return false;
    }
    return removeFrom(treeRoots.value);
  }

  return {
    foldersFlat,
    treeRoots,
    selectedId,
    focusNodeId,
    renamingId,
    loadInitialTree,
    loadChildren,
    toggleExpand,
    selectFolder,
    setFocus,
    findNodeById,
    handleTreeKeydown,
    createFolderUnder,
    startRenameItem,
    renameFolder,
    deleteItem,
    requestDelete
  };
});
