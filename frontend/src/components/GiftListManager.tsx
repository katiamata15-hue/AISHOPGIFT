import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  Users, 
  Plus, 
  Gift, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle,
  Search,
  ShoppingCart,
  CreditCard,
  Package
} from 'lucide-react';
import { GiftList, GiftListRecipient } from '@/types/giftList';
import { GiftRecipient } from '@/types/giftRecipient';
import { getListAlerts, saveGiftList, addRecipientToList, getListById } from '@/utils/giftListStorage';
import { getSavedRecipients, getRecipientById } from '@/utils/recipientStorage';
import { AddRecipientToListDialog } from './AddRecipientToListDialog';
import { RecipientGiftCard } from './RecipientGiftCard';
import { GiftRecipientForm } from './GiftRecipientForm';
import { BuyAllGiftsDialog } from './BuyAllGiftsDialog';
import { showSuccess } from '@/utils/toast';

interface GiftListManagerProps {
  listId: string;
  onBack: () => void;
  onStartShopping: (recipient: GiftRecipient) => void;
}

export const GiftListManager = ({ listId, onBack, onStartShopping }: GiftListManagerProps) => {
  const [list, setList] = useState<GiftList | null>(null);
  const [showAddRecipient, setShowAddRecipient] = useState(false);
  const [showNewRecipientForm, setShowNewRecipientForm] = useState(false);
  const [showBuyAllDialog, setShowBuyAllDialog] = useState(false);

  useEffect(() => {
    loadList();
  }, [listId]);

  // Reload list when component becomes visible (user returns from shopping)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadList();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [listId]);

  const loadList = () => {
    const loadedList = getListById(listId);
    setList(loadedList);
  };

  const handleAddExistingRecipient = (recipient: GiftRecipient) => {
    if (list) {
      addRecipientToList(list.id, recipient);
      loadList();
      setShowAddRecipient(false);
      showSuccess(`${recipient.name} added to ${list.name}!`);
    }
  };

  const handleCreateNewRecipient = (recipient: GiftRecipient) => {
    if (list) {
      addRecipientToList(list.id, recipient);
      loadList();
      setShowNewRecipientForm(false);
      showSuccess(`${recipient.name} added to ${list.name}!`);
    }
  };

  const handleStartShopping = (listRecipient: GiftListRecipient) => {
    // First try to get the full recipient data from saved recipients
    const savedRecipient = getRecipientById(listRecipient.id);
    
    if (savedRecipient) {
      // Use the saved recipient data (preserves all original data including ID)
      onStartShopping(savedRecipient);
    } else {
      // Fallback: convert GiftListRecipient to GiftRecipient (preserving the original ID)
      const recipient: GiftRecipient = {
        id: listRecipient.id, // CRITICAL: Preserve the exact same ID
        name: listRecipient.name,
        relationship: listRecipient.relationship,
        age: listRecipient.age,
        interests: listRecipient.interests,
        hobbies: [], // Not stored in GiftListRecipient
        personality: [], // Not stored in GiftListRecipient
        style: [], // Not stored in GiftListRecipient
        budget: listRecipient.budget,
        occasion: listRecipient.occasion,
        notes: '',
        createdAt: new Date()
      };
      onStartShopping(recipient);
    }
  };

  const handleGiftUpdated = () => {
    // Reload the list to get updated gift data
    loadList();
  };

  const handleBuyAllComplete = () => {
    loadList();
    setShowBuyAllDialog(false);
  };

  if (!list) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground">Gift list not found</p>
          <Button onClick={onBack} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Lists
          </Button>
        </div>
      </div>
    );
  }

  const alerts = getListAlerts(list);
  const totalEstimatedCost = (list as any).totalEstimatedCost || 0;
  const budgetProgress = Math.min((totalEstimatedCost / list.targetBudget) * 100, 100);
  const spentProgress = Math.min((list.totalSpent / list.targetBudget) * 100, 100);
  const completionPercentage = list.recipients.length > 0 
    ? Math.round(((list.recipients.length - list.recipientsWithoutGifts) / list.recipients.length) * 100)
    : 0;

  const purchasedGifts = list.gifts.filter(g => g.purchased);
  const plannedGifts = list.gifts.filter(g => !g.purchased);

  // Check if list is complete (all recipients have gifts) and has unpurchased gifts
  const isListComplete = list.recipients.length > 0 && list.recipientsWithoutGifts === 0;
  const hasUnpurchasedGifts = plannedGifts.length > 0;
  const canBuyAll = isListComplete && hasUnpurchasedGifts;

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'over-budget':
      case 'missing-gifts':
        return <AlertTriangle className="h-4 w-4" />;
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getAlertVariant = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      default:
        return 'default';
    }
  };

  if (showNewRecipientForm) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="mb-4">
          <Button variant="outline" onClick={() => setShowNewRecipientForm(false)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to {list.name}
          </Button>
        </div>
        <GiftRecipientForm onRecipientSet={handleCreateNewRecipient} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            All Lists
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{list.name}</h1>
            {list.description && (
              <p className="text-muted-foreground">{list.description}</p>
            )}
          </div>
          
          {/* Buy All Button - Only show when list is complete and has unpurchased gifts */}
          {canBuyAll && (
            <div className="flex flex-col items-end gap-2">
              <Button 
                onClick={() => setShowBuyAllDialog(true)}
                className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                size="lg"
              >
                <CreditCard className="h-5 w-5" />
                Buy All Gifts
              </Button>
              <div className="text-xs text-muted-foreground text-right">
                {plannedGifts.length} gift{plannedGifts.length !== 1 ? 's' : ''} • ${(totalEstimatedCost - list.totalSpent).toFixed(2)}
              </div>
            </div>
          )}
        </div>

        {/* Buy All Status Alert */}
        {isListComplete && !hasUnpurchasedGifts && (
          <Alert className="mb-4 border-green-200 bg-green-50">
            <Package className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>All gifts purchased!</strong> Every recipient in this list has their gifts and they've all been bought.
            </AlertDescription>
          </Alert>
        )}

        {isListComplete && hasUnpurchasedGifts && (
          <Alert className="mb-4 border-blue-200 bg-blue-50">
            <ShoppingCart className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <strong>List Complete!</strong> All recipients have gifts. You can now purchase all {plannedGifts.length} remaining gifts at once.
            </AlertDescription>
          </Alert>
        )}

        {/* Alerts */}
        {alerts.map((alert, index) => (
          <Alert key={index} variant={getAlertVariant(alert.severity)} className="mb-4">
            <div className="flex items-center gap-2">
              {getAlertIcon(alert.type)}
              <AlertDescription>
                {alert.message}
              </AlertDescription>
            </div>
          </Alert>
        ))}

        {/* Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Budget Progress */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Budget Tracking
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Total Planned Budget */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Planned</span>
                  <span className={`font-bold text-lg ${totalEstimatedCost > list.targetBudget ? 'text-red-600' : 'text-blue-600'}`}>
                    ${totalEstimatedCost.toFixed(2)}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mb-2">
                  Budget: ${list.targetBudget.toFixed(2)} | 
                  {totalEstimatedCost > list.targetBudget 
                    ? ` $${(totalEstimatedCost - list.targetBudget).toFixed(2)} over`
                    : ` $${(list.targetBudget - totalEstimatedCost).toFixed(2)} remaining`
                  }
                </div>
                <Progress 
                  value={budgetProgress} 
                  className={`h-3 ${totalEstimatedCost > list.targetBudget ? '[&>div]:bg-red-500' : '[&>div]:bg-blue-500'}`}
                />
              </div>

              {/* Breakdown */}
              {list.gifts.length > 0 && (
                <div className="space-y-2 pt-2 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Purchased</span>
                        <span className="font-medium text-green-600">
                          ${list.totalSpent.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {purchasedGifts.length} gift{purchasedGifts.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Planned</span>
                        <span className="font-medium text-orange-600">
                          ${(totalEstimatedCost - list.totalSpent).toFixed(2)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {plannedGifts.length} gift{plannedGifts.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Gift Progress */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Gift className="h-5 w-5" />
                Gift Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Recipients with Gifts</span>
                  <span className="font-medium">{completionPercentage}%</span>
                </div>
                <Progress value={completionPercentage} className="h-3" />
                <div className="text-xs text-muted-foreground">
                  {list.recipients.length - list.recipientsWithoutGifts} of {list.recipients.length} recipients have gifts
                </div>
                {list.gifts.length > 0 && (
                  <div className="text-xs text-muted-foreground pt-1">
                    {list.gifts.length} total gift{list.gifts.length !== 1 ? 's' : ''} planned
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recipients Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Users className="h-6 w-6" />
            Recipients ({list.recipients.length})
          </h2>
          <div className="flex gap-2">
            <AddRecipientToListDialog
              onRecipientSelect={handleAddExistingRecipient}
              onCreateNew={() => setShowNewRecipientForm(true)}
            />
          </div>
        </div>

        {list.recipients.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Recipients Yet</h3>
              <p className="text-muted-foreground mb-4">
                Add recipients to start finding the perfect gifts for them
              </p>
              <AddRecipientToListDialog
                onRecipientSelect={handleAddExistingRecipient}
                onCreateNew={() => setShowNewRecipientForm(true)}
              />
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.recipients.map((recipient) => {
              const recipientGifts = list.gifts.filter(g => g.recipientId === recipient.id);
              
              return (
                <RecipientGiftCard
                  key={recipient.id}
                  recipient={recipient}
                  gifts={recipientGifts}
                  onStartShopping={() => handleStartShopping(recipient)}
                  onGiftUpdated={handleGiftUpdated}
                  listId={list.id}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Buy All Gifts Dialog */}
      <BuyAllGiftsDialog
        open={showBuyAllDialog}
        onOpenChange={setShowBuyAllDialog}
        giftList={list}
        onPurchaseComplete={handleBuyAllComplete}
      />
    </div>
  );
};