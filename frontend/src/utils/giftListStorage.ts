import { GiftList, SavedGift, GiftListRecipient, BudgetAlert } from '@/types/giftList';
import { Product } from '@/types/product';
import { GiftRecipient } from '@/types/giftRecipient';

const GIFT_LISTS_STORAGE_KEY = 'gift-lists';

export const getGiftLists = (): GiftList[] => {
  try {
    const stored = localStorage.getItem(GIFT_LISTS_STORAGE_KEY);
    if (!stored) return [];
    
    const lists = JSON.parse(stored);
    return lists.map((list: any) => ({
      ...list,
      createdAt: new Date(list.createdAt),
      updatedAt: new Date(list.updatedAt),
      gifts: list.gifts.map((gift: any) => ({
        ...gift,
        addedAt: new Date(gift.addedAt)
      }))
    }));
  } catch (error) {
    console.error('Error loading gift lists:', error);
    return [];
  }
};

const calculateListMetrics = (list: GiftList): GiftList => {
  // Calculate total spent (only purchased gifts)
  const purchasedGifts = list.gifts.filter(gift => gift.purchased);
  
  list.totalSpent = purchasedGifts.reduce((total, gift) => {
    const price = Number(gift.productPrice) || 0;
    return total + price;
  }, 0);

  // Calculate total estimated cost (all gifts)
  const totalEstimatedCost = list.gifts.reduce((total, gift) => {
    const price = Number(gift.productPrice) || 0;
    return total + price;
  }, 0);

  // Update recipient metrics
  list.recipients.forEach(recipient => {
    const recipientGifts = list.gifts.filter(gift => gift.recipientId === recipient.id);
    recipient.hasGifts = recipientGifts.length > 0;
    recipient.totalGiftValue = recipientGifts.reduce((total, gift) => total + (Number(gift.productPrice) || 0), 0);
  });

  // Calculate alerts based on estimated total cost
  list.isOverBudget = totalEstimatedCost > list.targetBudget;
  list.recipientsWithoutGifts = list.recipients.filter(r => !r.hasGifts).length;

  // Store estimated cost directly on the list object
  (list as any).totalEstimatedCost = totalEstimatedCost;

  return list;
};

export const saveGiftList = (list: GiftList): void => {
  try {
    const lists = getGiftLists();
    const existingIndex = lists.findIndex(l => l.id === list.id);
    
    list.updatedAt = new Date();
    
    // Calculate metrics before saving
    list = calculateListMetrics(list);
    
    if (existingIndex !== -1) {
      lists[existingIndex] = list;
    } else {
      lists.push(list);
    }
    
    localStorage.setItem(GIFT_LISTS_STORAGE_KEY, JSON.stringify(lists));
  } catch (error) {
    console.error('Error saving gift list:', error);
  }
};

export const createGiftList = (
  name: string, 
  description: string, 
  targetBudget: number, 
  occasion?: string
): GiftList => {
  const newList: GiftList = {
    id: Date.now().toString(),
    name,
    description,
    occasion,
    targetBudget,
    recipients: [],
    gifts: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    totalSpent: 0,
    isOverBudget: false,
    recipientsWithoutGifts: 0
  };
  
  saveGiftList(newList);
  return newList;
};

export const addRecipientToList = (listId: string, recipient: GiftRecipient): void => {
  const lists = getGiftLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    const listRecipient: GiftListRecipient = {
      id: recipient.id,
      name: recipient.name,
      relationship: recipient.relationship,
      age: recipient.age,
      interests: recipient.interests,
      budget: recipient.budget,
      occasion: recipient.occasion,
      hasGifts: false,
      totalGiftValue: 0
    };
    
    // Check if recipient already exists
    const existingIndex = list.recipients.findIndex(r => r.id === recipient.id);
    if (existingIndex !== -1) {
      list.recipients[existingIndex] = listRecipient;
    } else {
      list.recipients.push(listRecipient);
    }
    
    saveGiftList(list);
  }
};

export const removeRecipientFromList = (listId: string, recipientId: string): void => {
  const lists = getGiftLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    // Remove recipient
    list.recipients = list.recipients.filter(r => r.id !== recipientId);
    // Remove their gifts
    list.gifts = list.gifts.filter(g => g.recipientId !== recipientId);
    saveGiftList(list);
  }
};

export const addGiftToList = (listId: string, product: Product, recipientId: string): void => {
  const lists = getGiftLists();
  const list = lists.find(l => l.id === listId);
  const recipient = list?.recipients.find(r => r.id === recipientId);
  
  if (!list || !recipient) {
    return;
  }
  
  const newGift: SavedGift = {
    id: Date.now().toString(),
    productId: product.id,
    productName: product.name,
    productPrice: Number(product.price), // Ensure it's a number
    productImage: product.image,
    recipientId,
    recipientName: recipient.name,
    priority: 'medium',
    purchased: false,
    addedAt: new Date(),
    occasion: list.occasion
  };
  
  list.gifts.push(newGift);
  
  // Force recalculation and save
  saveGiftList(list);
};

export const updateGift = (listId: string, giftId: string, updates: Partial<SavedGift>): void => {
  const lists = getGiftLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    const giftIndex = list.gifts.findIndex(g => g.id === giftId);
    
    if (giftIndex !== -1) {
      list.gifts[giftIndex] = { ...list.gifts[giftIndex], ...updates };
      saveGiftList(list);
    }
  }
};

export const removeGiftFromList = (listId: string, giftId: string): void => {
  const lists = getGiftLists();
  const list = lists.find(l => l.id === listId);
  
  if (list) {
    list.gifts = list.gifts.filter(g => g.id !== giftId);
    saveGiftList(list);
  }
};

export const deleteGiftList = (listId: string): void => {
  const lists = getGiftLists();
  const filteredLists = lists.filter(l => l.id !== listId);
  localStorage.setItem(GIFT_LISTS_STORAGE_KEY, JSON.stringify(filteredLists));
};

export const getListAlerts = (list: GiftList): BudgetAlert[] => {
  const alerts: BudgetAlert[] = [];
  const totalEstimatedCost = (list as any).totalEstimatedCost || 0;
  
  // Budget alerts (based on estimated total cost)
  if (list.isOverBudget) {
    const overAmount = totalEstimatedCost - list.targetBudget;
    alerts.push({
      type: 'over-budget',
      message: `Your estimated total ($${totalEstimatedCost.toFixed(2)}) is $${overAmount.toFixed(2)} over your budget of $${list.targetBudget}`,
      severity: overAmount > list.targetBudget * 0.2 ? 'high' : 'medium'
    });
  }
  
  // Missing gifts alerts
  if (list.recipientsWithoutGifts > 0) {
    alerts.push({
      type: 'missing-gifts',
      message: `${list.recipientsWithoutGifts} recipient${list.recipientsWithoutGifts > 1 ? 's' : ''} still need${list.recipientsWithoutGifts === 1 ? 's' : ''} gifts`,
      severity: 'medium'
    });
  }
  
  // Success message
  if (alerts.length === 0 && list.recipients.length > 0) {
    alerts.push({
      type: 'success',
      message: 'All recipients have gifts and you\'re within budget!',
      severity: 'low'
    });
  }
  
  return alerts;
};

export const getListById = (listId: string): GiftList | null => {
  const lists = getGiftLists();
  const list = lists.find(l => l.id === listId) || null;
  
  if (list) {
    // Ensure metrics are calculated when retrieving a list
    const calculatedList = calculateListMetrics(list);
    return calculatedList;
  }
  
  return null;
};