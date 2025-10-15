import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  DollarSign, 
  Gift, 
  ShoppingCart, 
  Calendar,
  Check,
  X
} from 'lucide-react';
import { GiftListRecipient, SavedGift } from '@/types/giftList';
import { updateGift, removeGiftFromList } from '@/utils/giftListStorage';
import { showSuccess } from '@/utils/toast';

interface RecipientGiftCardProps {
  recipient: GiftListRecipient;
  gifts: SavedGift[];
  onStartShopping: () => void;
  onGiftUpdated: () => void;
  listId: string;
}

export const RecipientGiftCard = ({ 
  recipient, 
  gifts, 
  onStartShopping, 
  onGiftUpdated,
  listId 
}: RecipientGiftCardProps) => {
  const totalGiftValue = gifts.reduce((sum, gift) => sum + gift.productPrice, 0);
  const purchasedGifts = gifts.filter(gift => gift.purchased);
  const totalSpent = purchasedGifts.reduce((sum, gift) => sum + gift.productPrice, 0);

  const handleTogglePurchased = (gift: SavedGift) => {
    updateGift(listId, gift.id, { purchased: !gift.purchased });
    onGiftUpdated();
    showSuccess(
      gift.purchased 
        ? `Marked ${gift.productName} as not purchased`
        : `Marked ${gift.productName} as purchased!`
    );
  };

  const handleRemoveGift = (gift: SavedGift) => {
    if (confirm(`Remove ${gift.productName} from ${recipient.name}'s gifts?`)) {
      removeGiftFromList(listId, gift.id);
      onGiftUpdated();
      showSuccess(`Removed ${gift.productName} from gift list`);
    }
  };

  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5" />
              {recipient.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{recipient.relationship}</p>
          </div>
          {!recipient.hasGifts && (
            <Badge variant="outline" className="text-xs">
              No gifts yet
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Recipient Info */}
        <div className="space-y-2 text-sm">
          {recipient.age && (
            <div className="flex items-center gap-2">
              <User className="h-3 w-3 text-muted-foreground" />
              <span>Age {recipient.age}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <DollarSign className="h-3 w-3 text-muted-foreground" />
            <span>${recipient.budget.min} - ${recipient.budget.max} budget</span>
          </div>

          {recipient.occasion && (
            <div className="flex items-center gap-2">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span>{recipient.occasion}</span>
            </div>
          )}
        </div>

        {/* Interests */}
        {recipient.interests.length > 0 && (
          <div>
            <div className="text-sm font-medium mb-2">Interests</div>
            <div className="flex flex-wrap gap-1">
              {recipient.interests.slice(0, 3).map(interest => (
                <Badge key={interest} variant="secondary" className="text-xs">
                  {interest}
                </Badge>
              ))}
              {recipient.interests.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{recipient.interests.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Gift Summary */}
        {gifts.length > 0 && (
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium flex items-center gap-2">
                <Gift className="h-4 w-4" />
                {gifts.length} Gift{gifts.length !== 1 ? 's' : ''}
              </span>
              <span className="text-sm text-muted-foreground">
                ${totalSpent.toFixed(2)} / ${totalGiftValue.toFixed(2)}
              </span>
            </div>
            
            {/* Gift List */}
            <div className="space-y-2">
              {gifts.map((gift) => (
                <div key={gift.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <button
                      onClick={() => handleTogglePurchased(gift)}
                      className={`flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center ${
                        gift.purchased 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {gift.purchased && <Check className="h-3 w-3" />}
                    </button>
                    <span className={`truncate ${gift.purchased ? 'line-through text-muted-foreground' : ''}`}>
                      {gift.productName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-medium">${gift.productPrice}</span>
                    <button
                      onClick={() => handleRemoveGift(gift)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        <Button onClick={onStartShopping} className="w-full">
          <ShoppingCart className="h-4 w-4 mr-2" />
          {gifts.length > 0 ? 'Find More Gifts' : 'Start Shopping'}
        </Button>
      </CardContent>
    </Card>
  );
};