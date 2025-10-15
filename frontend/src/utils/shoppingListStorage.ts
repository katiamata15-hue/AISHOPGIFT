import { ShoppingList, ShoppingListItem } from '@/types/shoppingList';

const STORAGE_KEY = 'shopping-lists';

export const getShoppingLists = (): ShoppingList[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const lists = JSON.parse(stored);
    // Convert date strings back to Date objects
    return lists.map((list: any) => ({
      ...list,
      createdAt: new Date(list.createdAt),
      updatedAt: new Date(list.updatedAt),
      items: list.items.map((item: any) => ({
        ...item,
        addedAt: new Date(item.addedAt)
      }))
    }));
  } catch (error) {
    console.error('Error loading shopping lists:', error);
    return [];
  }
};

export const saveShoppingLists = (lists: ShoppingList[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
  } catch (error) {
    console.error('Error saving shopping lists:', error);
  }
};

export const createShoppingList = (name: string, description?: string): ShoppingList => {
  const newList: ShoppingList = {
    id: Date.now().toString(),
    name,
    description,
    items: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    totalEstimatedCost: 0,
    completedItems: 0,
    color: getRandomColor()
  };
  
  const lists = getShoppingLists();
  lists.push(newList);
  saveShoppingLists(lists);
  
  return newList;
};

export const updateShoppingList = (updatedList: ShoppingList): void => {
  const lists = getShoppingLists();
  const index = lists.findIndex(list => list.id === updatedList.id);
  
  if (index !== -1) {
    updatedList.updatedAt = new Date();
    updatedList.totalEstimatedCost = calculateTotalCost(updatedList.items);
    updatedList.completedItems = updatedList.items.filter(item => item.completed).length;
    
    lists[index] = updatedList;
    saveShoppingLists(lists);
  }
};

export const deleteShoppingList = (listId: string): void => {
  const lists = getShoppingLists();
  const filteredLists = lists.filter(list => list.id !== listId);
  saveShoppingLists(filteredLists);
};

export const addItemToList = (listId: string, item: Omit<ShoppingListItem, 'id' | 'addedAt'>): void => {
  const lists = getShoppingLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    const newItem: ShoppingListItem = {
      ...item,
      id: Date.now().toString(),
      addedAt: new Date()
    };
    
    list.items.push(newItem);
    updateShoppingList(list);
  }
};

export const updateListItem = (listId: string, itemId: string, updates: Partial<ShoppingListItem>): void => {
  const lists = getShoppingLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    const itemIndex = list.items.findIndex(item => item.id === itemId);
    if (itemIndex !== -1) {
      list.items[itemIndex] = { ...list.items[itemIndex], ...updates };
      updateShoppingList(list);
    }
  }
};

export const removeItemFromList = (listId: string, itemId: string): void => {
  const lists = getShoppingLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    list.items = list.items.filter(item => item.id !== itemId);
    updateShoppingList(list);
  }
};

const calculateTotalCost = (items: ShoppingListItem[]): number => {
  return items.reduce((total, item) => {
    return total + (item.price || 0) * item.quantity;
  }, 0);
};

const getRandomColor = (): string => {
  const colors = [
    'bg-blue-100 border-blue-200',
    'bg-green-100 border-green-200',
    'bg-purple-100 border-purple-200',
    'bg-orange-100 border-orange-200',
    'bg-pink-100 border-pink-200',
    'bg-indigo-100 border-indigo-200'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};