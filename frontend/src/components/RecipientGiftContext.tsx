import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Gift, 
  List, 
  DollarSign, 
  Check, 
  ShoppingBag,
  ExternalLink,
  User,
  AlertCircle,
  Package,
  Clock
} from 'lucide-react';
import { GiftRecipient } from '@/types/giftRecipient';
import { RecipientGiftContext } from '@/utils/giftListHelpers';

interface RecipientGiftContextProps {
  recipient: GiftRecipient;
  giftContext: RecipientGiftContext;
  onViewList?: (listId: string) => void;
}

export const RecipientGiftContext = ({ 
  recipient, 
  giftContext, 
  onViewList 
}: RecipientGiftContextProps) => {
  const { listsContainingRecipient, existingGifts, totalGiftValue, purchasedGiftValue } = giftContext;

  if (listsContainingRecipient.length === 0) {
    return (
      <Card className="mb-6 border-dashed border-2">
        <CardContent className="text-center py-8">
          <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Existing Gift Lists</h3>
          <p className="text-muted-foreground">
            {recipient.name} is not in any gift lists yet. Any gifts you add will create a new list automatically.
          </p>
        </CardContent>
      </Card>
    );
  }

  const plannedGifts = existingGifts.filter(g => !g.purchased);
  const purchasedGifts = existingGifts.filter(g => g.purchased);

  return (
    <div className="mb-6 space-y-4">
      {/* Main Status Card */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl flex items-center gap-3">
            <ShoppingBag className="h-6 w-6 text-blue-600" />
            {recipient.name}'s Existing Gifts
          </CardTitle>
          <p className="text-muted-foreground">
            Here are all the gifts already planned or purchased for {recipient.name} across your gift lists
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/70 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{listsContainingRecipient.length}</div>
              <div className="text-sm text-muted-foreground">Gift Lists</div>
            </div>
            <div className="bg-white/70 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-600">{plannedGifts.length}</div>
              <div className="text-sm text-muted-foreground">Planned Gifts</div>
            </div>
            <div className="bg-white/70 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{purchasedGifts.length}</div>
              <div className="text-sm text-muted-foreground">Purchased</div>
            </div>
            <div className="bg-white/70 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">${totalGiftValue.toFixed(0)}</div>
              <div className="text-sm text-muted-foreground">Total Value</div>
            </div>
          </div>

          {/* Alert for Shopping */}
          <div className="bg-blue-100 border border-blue-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-semibold text-blue-800 mb-1">Avoid Duplicate Gifts!</div>
                <div className="text-blue-700 text-sm">
                  Products already in your lists will show special badges to help you avoid buying duplicates. 
                  Look for "In List" or "Purchased" labels on products below.
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Gift Lists */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <List className="h-5 w-5" />
          Gift Lists & Items ({listsContainingRecipient.length} lists)
        </h3>
        
        {listsContainingRecipient.map(list => {
          const recipientGifts = list.gifts.filter(g => g.recipientId === recipient.id);
          const recipientPurchased = recipientGifts.filter(g => g.purchased);
          const recipientPlanned = recipientGifts.filter(g => !g.purchased);
          const recipientSpent = recipientPurchased.reduce((sum, g) => sum + Number(g.productPrice), 0);
          const recipientPlannedValue = recipientPlanned.reduce((sum, g) => sum + Number(g.productPrice), 0);
          
          return (
            <Card key={list.id} className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Gift className="h-5 w-5 text-blue-600" />
                      {list.name}
                      {onViewList && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => onViewList(list.id)}
                          className="h-7 w-7 p-0 ml-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </CardTitle>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span>{recipientGifts.length} gifts total</span>
                      <span>${recipientSpent.toFixed(0)} purchased</span>
                      <span>${recipientPlannedValue.toFixed(0)} planned</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    {list.occasion && (
                      <Badge variant="outline" className="text-xs">
                        {list.occasion}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {recipientGifts.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    No gifts for {recipient.name} in this list yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Purchased Gifts */}
                    {recipientPurchased.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Check className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-700">
                            Purchased ({recipientPurchased.length})
                          </span>
                        </div>
                        <div className="space-y-2 ml-6">
                          {recipientPurchased.map(gift => (
                            <div key={gift.id} className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                              <div className="flex items-center gap-3">
                                <Package className="h-4 w-4 text-green-600" />
                                <span className="font-medium">{gift.productName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-green-700">${gift.productPrice}</span>
                                <Badge className="bg-green-600 hover:bg-green-700 text-xs">
                                  Bought
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Planned Gifts */}
                    {recipientPlanned.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4 text-orange-600" />
                          <span className="font-medium text-orange-700">
                            Planned ({recipientPlanned.length})
                          </span>
                        </div>
                        <div className="space-y-2 ml-6">
                          {recipientPlanned.map(gift => (
                            <div key={gift.id} className="flex items-center justify-between bg-orange-50 p-3 rounded-lg">
                              <div className="flex items-center gap-3">
                                <Gift className="h-4 w-4 text-orange-600" />
                                <span className="font-medium">{gift.productName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-orange-700">${gift.productPrice}</span>
                                <Badge variant="secondary" className="text-xs">
                                  In List
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary Card */}
      {existingGifts.length > 0 && (
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-purple-600" />
              Total Gift Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  ${purchasedGiftValue.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Already Purchased ({purchasedGifts.length} gifts)
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600 mb-1">
                  ${(totalGiftValue - purchasedGiftValue).toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Still Planned ({plannedGifts.length} gifts)
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};