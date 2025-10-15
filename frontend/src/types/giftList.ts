export interface SavedGift {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  productImage: string;
  recipientId: string;
  recipientName: string;
  notes?: string;
  priority: 'low' | 'medium' | 'high';
  purchased: boolean;
  addedAt: Date;
  occasion?: string;
}

export interface GiftListRecipient {
  id: string;
  name: string;
  relationship: string;
  age?: number;
  interests: string[];
  budget: {
    min: number;
    max: number;
  };
  occasion?: string;
  hasGifts: boolean;
  totalGiftValue: number;
}

export interface GiftList {
  id: string;
  name: string;
  description?: string;
  occasion?: string;
  targetBudget: number;
  recipients: GiftListRecipient[];
  gifts: SavedGift[];
  createdAt: Date;
  updatedAt: Date;
  totalSpent: number;
  isOverBudget: boolean;
  recipientsWithoutGifts: number;
}

export interface BudgetAlert {
  type: 'over-budget' | 'missing-gifts' | 'success';
  message: string;
  severity: 'low' | 'medium' | 'high';
}