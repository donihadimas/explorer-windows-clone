export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  hasChildren?: boolean;     // cepat cek apakah ada child tanpa memuatnya
  childrenCount?: number;
  // metadata opsional
  createdAt?: string;
  updatedAt?: string;
}

export type FolderNode = FolderItem & {
  children?: FolderNode[];   // undefined = not loaded yet, [] = loaded & empty
  isLoading?: boolean;
  isExpanded?: boolean;
};
