export interface ShoppingListItem {
  id: string;
  name: string;
  quantity: number;
  price?: number;
  category?: string;
  completed: boolean;
  productId?: string; // Reference to product if added from search
  notes?: string;
  addedAt: Date;
}

export interface ShoppingList {
  id: string;
  name: string;
  description?: string;
  items: ShoppingListItem[];
  createdAt: Date;
  updatedAt: Date;
  totalEstimatedCost: number;
  completedItems: number;
  color?: string;
}