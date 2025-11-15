import type { FolderItem, FolderNode } from "@/types";

export function buildTreeFromFlat(folders: FolderItem[]): FolderNode[] {
  const map = new Map<string, FolderNode>();
  const roots: FolderNode[] = [];

  for (const f of folders) {
    map.set(f.id, { ...f, children: f.hasChildren ? undefined : [] });
  }

  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      const parent = map.get(node.parentId)!;
      if (parent.children === undefined) parent.children = [];
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  // Optional: sort children by name
  const sortRec = (nodes?: FolderNode[]) => {
    if (!nodes) return;
    nodes.sort((a, b) => a.name.localeCompare(b.name));
    nodes.forEach(n => sortRec(n.children));
  };
  sortRec(roots);

  return roots;
}
