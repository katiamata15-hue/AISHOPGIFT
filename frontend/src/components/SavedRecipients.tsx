import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { User, Search, Calendar, DollarSign, Trash2, Plus, Gift, List, Package, Clock, Camera, RefreshCw } from 'lucide-react';
import { GiftRecipient } from '@/types/giftRecipient';
import { getSavedRecipients, deleteRecipient, regenerateAllAvatars } from '@/utils/recipientStorage';
import { getRecipientGiftContext } from '@/utils/giftListHelpers';
import { CSSAvatar } from './CSSAvatar';
import { showSuccess } from '@/utils/toast';

interface SavedRecipientsProps {
  onRecipientSelect: (recipient: GiftRecipient) => void;
  onCreateNew: () => void;
}

interface RecipientWithGifts extends GiftRecipient {
  giftContext: {
    listsContainingRecipient: any[];
    existingGifts: any[];
    totalGiftValue: number;
    purchasedGiftValue: number;
  };
}

export const SavedRecipients = ({ onRecipientSelect, onCreateNew }: SavedRecipientsProps) => {
  const [recipients, setRecipients] = useState<RecipientWithGifts[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadRecipients();
  }, []);

  const loadRecipients = () => {
    const saved = getSavedRecipients();
    
    // Enhance each recipient with their gift context
    const recipientsWithGifts = saved.map(recipient => {
      const giftContext = getRecipientGiftContext(recipient.id);
      return {
        ...recipient,
        giftContext
      };
    });
    
    setRecipients(recipientsWithGifts);
  };

  const handleDelete = (recipient: GiftRecipient) => {
    if (!confirm(`Delete ${recipient.name} from saved recipients?`)) return;
    
    deleteRecipient(recipient.id);
    loadRecipients();
    showSuccess(`${recipient.name} removed from saved recipients`);
  };

  const handleRegenerateAvatars = () => {
    regenerateAllAvatars();
    loadRecipients();
    showSuccess('All avatars have been regenerated with new colorful designs!');
  };

  const filteredRecipients = recipients.filter(recipient =>
    recipient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipient.relationship.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (recipient.occasion && recipient.occasion.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (recipients.length === 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="text-center py-12">
          <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Saved Recipients</h3>
          <p className="text-muted-foreground mb-4">
            Save recipients to quickly find gifts for them in the future
          </p>
          <Button onClick={onCreateNew}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Recipient
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Saved Recipients ({recipients.length})
            </CardTitle>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleRegenerateAvatars}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Avatars
              </Button>
              <Button onClick={onCreateNew}>
                <Plus className="h-4 w-4 mr-2" />
                Add New
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search recipients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Recipients Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipients.map((recipient) => {
              const { giftContext } = recipient;
              const plannedGifts = giftContext.existingGifts.filter(g => !g.purchased);
              const purchasedGifts = giftContext.existingGifts.filter(g => g.purchased);
              
              return (
                <Card key={recipient.id} className="hover:shadow-md transition-shadow cursor-pointer relative">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="relative">
                          <CSSAvatar
                            name={recipient.name}
                            id={recipient.id}
                            size={48}
                            className="border-2 border-gray-200 shadow-sm"
                          />
                          
                          {recipient.profilePictureSource && (
                            <div className="absolute -bottom-1 -right-1">
                              <div className="w-4 h-4 rounded-full bg-white border border-gray-300 flex items-center justify-center">
                                {recipient.profilePictureSource === 'social-media' ? (
                                  <Camera className="h-2 w-2 text-blue-600" />
                                ) : recipient.profilePictureSource === 'ai-generated' ? (
                                  <span className="text-xs">🤖</span>
                                ) : (
                                  <span className="text-xs">📁</span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg truncate">{recipient.name}</h3>
                          <p className="text-sm text-muted-foreground">{recipient.relationship}</p>
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(recipient);
                        }}
                        className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Basic Info */}
                    <div className="space-y-2 mb-4">
                      {recipient.age && (
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span>Age {recipient.age}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-3 w-3 text-muted-foreground" />
                        <span>${recipient.budget.min} - ${recipient.budget.max}</span>
                      </div>

                      {recipient.occasion && (
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span>{recipient.occasion}</span>
                        </div>
                      )}
                    </div>

                    {/* Gift Lists & Status */}
                    {giftContext.listsContainingRecipient.length > 0 ? (
                      <div className="space-y-3 mb-4">
                        {/* Gift Lists */}
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <List className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-sm">
                              In {giftContext.listsContainingRecipient.length} Gift List{giftContext.listsContainingRecipient.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {giftContext.listsContainingRecipient.slice(0, 2).map(list => (
                              <Badge key={list.id} variant="outline" className="text-xs">
                                {list.name}
                              </Badge>
                            ))}
                            {giftContext.listsContainingRecipient.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{giftContext.listsContainingRecipient.length - 2} more
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Gift Status */}
                        <div className="grid grid-cols-2 gap-2">
                          {plannedGifts.length > 0 && (
                            <div className="bg-orange-50 border border-orange-200 p-2 rounded-lg">
                              <div className="flex items-center gap-1 mb-1">
                                <Clock className="h-3 w-3 text-orange-600" />
                                <span className="text-xs font-medium text-orange-700">
                                  {plannedGifts.length} Planned
                                </span>
                              </div>
                              <div className="text-xs text-orange-600">
                                ${(giftContext.totalGiftValue - giftContext.purchasedGiftValue).toFixed(0)}
                              </div>
                            </div>
                          )}
                          
                          {purchasedGifts.length > 0 && (
                            <div className="bg-green-50 border border-green-200 p-2 rounded-lg">
                              <div className="flex items-center gap-1 mb-1">
                                <Package className="h-3 w-3 text-green-600" />
                                <span className="text-xs font-medium text-green-700">
                                  {purchasedGifts.length} Bought
                                </span>
                              </div>
                              <div className="text-xs text-green-600">
                                ${giftContext.purchasedGiftValue.toFixed(0)}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Sample Gifts Preview */}
                        {giftContext.existingGifts.length > 0 && (
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-1">Recent Gifts:</div>
                            <div className="space-y-1">
                              {giftContext.existingGifts.slice(0, 2).map(gift => (
                                <div key={gift.id} className="flex items-center justify-between text-xs">
                                  <span className={`truncate ${gift.purchased ? 'line-through text-muted-foreground' : ''}`}>
                                    {gift.productName}
                                  </span>
                                  <div className="flex items-center gap-1 ml-2">
                                    <span className="font-medium">${gift.productPrice}</span>
                                    {gift.purchased && <Package className="h-3 w-3 text-green-600" />}
                                  </div>
                                </div>
                              ))}
                              {giftContext.existingGifts.length > 2 && (
                                <div className="text-xs text-muted-foreground">
                                  +{giftContext.existingGifts.length - 2} more gifts
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Gift className="h-4 w-4" />
                          <span>No gift lists yet</span>
                        </div>
                      </div>
                    )}

                    {/* Interests Preview */}
                    {recipient.interests.length > 0 && (
                      <div className="mb-4">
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

                    <Button 
                      className="w-full" 
                      onClick={() => onRecipientSelect(recipient)}
                    >
                      <Gift className="h-4 w-4 mr-2" />
                      Find Gifts for {recipient.name}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};