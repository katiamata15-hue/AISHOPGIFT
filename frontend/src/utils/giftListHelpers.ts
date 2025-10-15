import { getGiftLists } from './giftListStorage';
import { GiftList, SavedGift } from '@/types/giftList';

export interface RecipientGiftContext {
  listsContainingRecipient: GiftList[];
  existingGifts: SavedGift[];
  totalGiftValue: number;
  purchasedGiftValue: number;
}

export const getRecipientGiftContext = (recipientId: string): RecipientGiftContext => {
  const allLists = getGiftLists();
  
  // Find lists that contain this recipient
  const listsContainingRecipient = allLists.filter(list => {
    return list.recipients.some(r => r.id === recipientId);
  });
  
  // Get all gifts for this recipient across all lists
  const existingGifts: SavedGift[] = [];
  listsContainingRecipient.forEach(list => {
    const recipientGifts = list.gifts.filter(gift => {
      return gift.recipientId === recipientId;
    });
    
    existingGifts.push(...recipientGifts);
  });
  
  // Calculate totals
  const totalGiftValue = existingGifts.reduce((sum, gift) => sum + Number(gift.productPrice), 0);
  const purchasedGiftValue = existingGifts
    .filter(gift => gift.purchased)
    .reduce((sum, gift) => sum + Number(gift.productPrice), 0);
  
  return {
    listsContainingRecipient,
    existingGifts,
    totalGiftValue,
    purchasedGiftValue
  };
};

export const isProductAlreadyAdded = (productId: string, recipientId: string): boolean => {
  const context = getRecipientGiftContext(recipientId);
  return context.existingGifts.some(gift => gift.productId === productId);
};

export const getGiftByProductId = (productId: string, recipientId: string): SavedGift | null => {
  const context = getRecipientGiftContext(recipientId);
  return context.existingGifts.find(gift => gift.productId === productId) || null;
};