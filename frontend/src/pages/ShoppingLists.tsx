import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { GiftListDashboard } from '@/components/GiftListDashboard';
import { GiftListManager } from '@/components/GiftListManager';
import { GiftProductSearch } from '@/components/GiftProductSearch';
import { GiftList } from '@/types/giftList';
import { GiftRecipient } from '@/types/giftRecipient';

const ShoppingLists = () => {
  const [selectedList, setSelectedList] = useState<GiftList | null>(null);
  const [shoppingRecipient, setShoppingRecipient] = useState<GiftRecipient | null>(null);

  const handleListSelect = (list: GiftList) => {
    setSelectedList(list);
    setShoppingRecipient(null);
  };

  const handleBackToDashboard = () => {
    setSelectedList(null);
    setShoppingRecipient(null);
  };

  const handleStartShopping = (recipient: GiftRecipient) => {
    setShoppingRecipient(recipient);
  };

  const handleBackToListManager = () => {
    setShoppingRecipient(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {shoppingRecipient ? (
        <div>
          {/* Shopping mode - show product search for specific recipient */}
          <GiftProductSearch 
            initialRecipient={shoppingRecipient}
            onBackToLists={handleBackToListManager}
          />
        </div>
      ) : selectedList ? (
        <GiftListManager 
          listId={selectedList.id}
          onBack={handleBackToDashboard}
          onStartShopping={handleStartShopping}
        />
      ) : (
        <GiftListDashboard onListSelect={handleListSelect} />
      )}
    </div>
  );
};

export default ShoppingLists;