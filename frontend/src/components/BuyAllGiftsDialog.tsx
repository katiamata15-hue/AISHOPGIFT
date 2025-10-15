import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  CreditCard, 
  ShoppingCart, 
  Check, 
  Loader2, 
  Package, 
  DollarSign,
  User,
  Gift,
  CheckCircle,
  Truck,
  Bot,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Lock,
  Zap
} from 'lucide-react';
import { GiftList, SavedGift } from '@/types/giftList';
import { updateGift } from '@/utils/giftListStorage';
import { showSuccess } from '@/utils/toast';

interface BuyAllGiftsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  giftList: GiftList;
  onPurchaseComplete: () => void;
}

interface PaymentInfo {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  billingAddress: string;
  city: string;
  zipCode: string;
}

interface RetailerPurchase {
  retailer: string;
  gifts: SavedGift[];
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'retrying';
  progress: number;
  currentStep: string;
  orderId?: string;
  error?: string;
}

export const BuyAllGiftsDialog = ({ 
  open, 
  onOpenChange, 
  giftList, 
  onPurchaseComplete 
}: BuyAllGiftsDialogProps) => {
  const [step, setStep] = useState<'review' | 'payment' | 'ai-processing' | 'success'>('review');
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    cardNumber: '4532 1234 5678 9012', // Pre-filled for demo
    expiryDate: '12/25',
    cvv: '123',
    cardholderName: 'John Doe',
    billingAddress: '123 Main Street',
    city: 'New York',
    zipCode: '10001'
  });
  const [retailerPurchases, setRetailerPurchases] = useState<RetailerPurchase[]>([]);
  const [aiProgress, setAiProgress] = useState(0);
  const [currentAiTask, setCurrentAiTask] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Get only unpurchased gifts
  const unpurchasedGifts = giftList.gifts.filter(gift => !gift.purchased);
  const totalAmount = unpurchasedGifts.reduce((sum, gift) => sum + Number(gift.productPrice), 0);
  const tax = totalAmount * 0.08; // 8% tax
  const shipping = unpurchasedGifts.length > 0 ? 9.99 : 0;
  const finalTotal = totalAmount + tax + shipping;

  // Get retailer from product category (simulated)
  const getRetailerFromCategory = (productName: string): string => {
    if (productName.toLowerCase().includes('gaming') || productName.toLowerCase().includes('keyboard') || productName.toLowerCase().includes('headset')) {
      return 'Amazon';
    }
    if (productName.toLowerCase().includes('craft') || productName.toLowerCase().includes('art')) {
      return 'Etsy';
    }
    if (productName.toLowerCase().includes('beauty') || productName.toLowerCase().includes('skincare')) {
      return 'Target';
    }
    if (productName.toLowerCase().includes('yoga') || productName.toLowerCase().includes('fitness')) {
      return 'Amazon';
    }
    if (productName.toLowerCase().includes('wine') || productName.toLowerCase().includes('coffee')) {
      return 'Whole Foods';
    }
    if (productName.toLowerCase().includes('book')) {
      return 'Amazon';
    }
    // Default fallback
    return 'Amazon';
  };

  // Group gifts by retailer
  const groupGiftsByRetailer = () => {
    const grouped: { [key: string]: SavedGift[] } = {};
    unpurchasedGifts.forEach(gift => {
      const retailer = getRetailerFromCategory(gift.productName);
      
      if (!grouped[retailer]) {
        grouped[retailer] = [];
      }
      grouped[retailer].push(gift);
    });
    return grouped;
  };

  const handlePaymentInfoChange = (field: keyof PaymentInfo, value: string) => {
    setPaymentInfo(prev => ({ ...prev, [field]: value }));
  };

  const isPaymentInfoValid = () => {
    return paymentInfo.cardNumber.length >= 16 &&
           paymentInfo.expiryDate.length >= 5 &&
           paymentInfo.cvv.length >= 3 &&
           paymentInfo.cardholderName.trim() !== '' &&
           paymentInfo.billingAddress.trim() !== '' &&
           paymentInfo.city.trim() !== '' &&
           paymentInfo.zipCode.length >= 5;
  };

  const simulateAIPurchasing = async () => {
    setIsProcessing(true);
    
    const groupedGifts = groupGiftsByRetailer();
    const retailers = Object.keys(groupedGifts);
    
    // Initialize retailer purchases
    const initialPurchases: RetailerPurchase[] = retailers.map(retailer => ({
      retailer,
      gifts: groupedGifts[retailer],
      status: 'pending',
      progress: 0,
      currentStep: 'Initializing...'
    }));
    
    setRetailerPurchases(initialPurchases);
    setStep('ai-processing');
    setAiProgress(0);
    setCurrentAiTask('AI Co-pilot initializing multi-retailer purchase...');

    // Simulate AI coordination process
    const steps = [
      'Analyzing gift sources and retailers...',
      'Authenticating with retailer accounts...',
      'Optimizing purchase strategy...',
      'Beginning coordinated checkout process...'
    ];

    // Initial setup phase
    for (let i = 0; i < steps.length; i++) {
      setCurrentAiTask(steps[i]);
      setAiProgress((i + 1) * 15);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    // Process each retailer
    for (let i = 0; i < retailers.length; i++) {
      const retailer = retailers[i];
      const retailerGifts = groupedGifts[retailer];
      
      setCurrentAiTask(`Processing ${retailer} (${retailerGifts.length} items)...`);
      
      // Update this retailer to processing
      setRetailerPurchases(prev => prev.map(rp => 
        rp.retailer === retailer 
          ? { ...rp, status: 'processing', currentStep: 'Connecting to ' + retailer }
          : rp
      ));

      // Simulate retailer-specific steps
      const retailerSteps = [
        'Connecting to ' + retailer,
        'Adding items to cart',
        'Applying payment method',
        'Handling security verification',
        'Processing payment',
        'Confirming order'
      ];

      for (let stepIndex = 0; stepIndex < retailerSteps.length; stepIndex++) {
        const stepProgress = ((stepIndex + 1) / retailerSteps.length) * 100;
        
        setRetailerPurchases(prev => prev.map(rp => 
          rp.retailer === retailer 
            ? { 
                ...rp, 
                progress: stepProgress,
                currentStep: retailerSteps[stepIndex]
              }
            : rp
        ));

        // Simulate some steps taking longer
        const delay = retailerSteps[stepIndex].includes('security') ? 2000 : 
                     retailerSteps[stepIndex].includes('payment') ? 1500 : 600;
        await new Promise(resolve => setTimeout(resolve, delay));

        // Simulate occasional retry for realism
        if (stepIndex === 3 && Math.random() > 0.7) {
          setRetailerPurchases(prev => prev.map(rp => 
            rp.retailer === retailer 
              ? { 
                  ...rp, 
                  status: 'retrying',
                  currentStep: 'Retrying security verification...'
                }
              : rp
          ));
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      // Complete this retailer
      const orderId = `${retailer.toUpperCase()}-${Date.now().toString().slice(-6)}`;
      
      setRetailerPurchases(prev => prev.map(rp => 
        rp.retailer === retailer 
          ? { 
              ...rp, 
              status: 'completed',
              progress: 100,
              currentStep: 'Order confirmed',
              orderId
            }
          : rp
      ));

      // Update overall progress
      const overallProgress = 60 + ((i + 1) / retailers.length) * 35;
      setAiProgress(overallProgress);
      setCurrentAiTask(`Completed ${retailer}. Processing remaining retailers...`);
      
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Final steps
    setCurrentAiTask('Updating gift statuses...');
    setAiProgress(95);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mark all gifts as purchased
    for (const gift of unpurchasedGifts) {
      updateGift(giftList.id, gift.id, { purchased: true });
    }

    setCurrentAiTask('Purchase complete! All orders confirmed.');
    setAiProgress(100);
    await new Promise(resolve => setTimeout(resolve, 1000));

    setStep('success');
    setIsProcessing(false);
    onPurchaseComplete();
    showSuccess(`AI Co-pilot successfully purchased ${unpurchasedGifts.length} gifts from ${retailers.length} retailers!`);
  };

  const handlePurchase = () => {
    if (!isPaymentInfoValid()) {
      return;
    }
    
    simulateAIPurchasing().catch(error => {
      console.error('Error in AI simulation:', error);
      setIsProcessing(false);
    });
  };

  const handleClose = () => {
    setStep('review');
    setRetailerPurchases([]);
    setAiProgress(0);
    setCurrentAiTask('');
    setIsProcessing(false);
    // Keep demo payment info for easier testing
    onOpenChange(false);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  if (unpurchasedGifts.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              All Gifts Purchased
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <Package className="h-12 w-12 mx-auto mb-4 text-green-600" />
            <p className="text-muted-foreground">
              All gifts in this list have already been purchased!
            </p>
          </div>
          <Button onClick={() => onOpenChange(false)} className="w-full">
            Close
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  const groupedGifts = groupGiftsByRetailer();
  const retailers = Object.keys(groupedGifts);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {step === 'ai-processing' ? (
              <>
                <Bot className="h-5 w-5 text-blue-600" />
                AI Co-pilot Processing Orders
              </>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5" />
                {step === 'review' && 'Review Multi-Retailer Order'}
                {step === 'payment' && 'Payment Information'}
                {step === 'success' && 'All Orders Complete!'}
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Review Step */}
        {step === 'review' && (
          <div className="space-y-6">
            <Alert>
              <Bot className="h-4 w-4" />
              <AlertDescription>
                <strong>AI Co-pilot will handle purchasing:</strong> Your {unpurchasedGifts.length} gifts are from {retailers.length} different retailers. 
                Our AI assistant will coordinate purchases across all platforms automatically.
              </AlertDescription>
            </Alert>

            {/* Retailer Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Multi-Retailer Order Summary</CardTitle>
                <p className="text-sm text-muted-foreground">
                  AI Co-pilot will purchase from {retailers.length} different retailers
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {retailers.map(retailer => {
                  const retailerGifts = groupedGifts[retailer];
                  const retailerTotal = retailerGifts.reduce((sum, gift) => sum + Number(gift.productPrice), 0);
                  
                  return (
                    <div key={retailer} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">{retailer}</span>
                          <Badge variant="outline" className="text-xs">
                            {retailerGifts.length} item{retailerGifts.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                        <span className="font-semibold">${retailerTotal.toFixed(2)}</span>
                      </div>
                      
                      <div className="space-y-2">
                        {retailerGifts.map(gift => (
                          <div key={gift.id} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                            <div className="flex-1">
                              <div className="font-medium">{gift.productName}</div>
                              <div className="text-xs text-muted-foreground">
                                For {gift.recipientName}
                              </div>
                            </div>
                            <div className="font-medium">${gift.productPrice}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                <Separator />
                
                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal ({unpurchasedGifts.length} items)</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (estimated)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping (estimated)</span>
                    <span>${shipping.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button onClick={() => setStep('payment')} className="flex-1">
                Continue to Payment
              </Button>
            </div>
          </div>
        )}

        {/* Payment Step */}
        {step === 'payment' && (
          <div className="space-y-6">
            <Alert>
              <Lock className="h-4 w-4" />
              <AlertDescription>
                <strong>Demo Mode:</strong> Payment information is pre-filled for testing. 
                The AI Co-pilot will simulate purchasing from {retailers.length} different retailers.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label>Card Number</Label>
                    <Input
                      placeholder="1234 5678 9012 3456"
                      value={paymentInfo.cardNumber}
                      onChange={(e) => handlePaymentInfoChange('cardNumber', formatCardNumber(e.target.value))}
                      maxLength={19}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Expiry Date</Label>
                      <Input
                        placeholder="MM/YY"
                        value={paymentInfo.expiryDate}
                        onChange={(e) => handlePaymentInfoChange('expiryDate', formatExpiryDate(e.target.value))}
                        maxLength={5}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>CVV</Label>
                      <Input
                        placeholder="123"
                        value={paymentInfo.cvv}
                        onChange={(e) => handlePaymentInfoChange('cvv', e.target.value.replace(/\D/g, ''))}
                        maxLength={4}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Cardholder Name</Label>
                    <Input
                      placeholder="John Doe"
                      value={paymentInfo.cardholderName}
                      onChange={(e) => handlePaymentInfoChange('cardholderName', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Billing Address</Label>
                    <Input
                      placeholder="123 Main Street"
                      value={paymentInfo.billingAddress}
                      onChange={(e) => handlePaymentInfoChange('billingAddress', e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Input
                        placeholder="New York"
                        value={paymentInfo.city}
                        onChange={(e) => handlePaymentInfoChange('city', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>ZIP Code</Label>
                      <Input
                        placeholder="10001"
                        value={paymentInfo.zipCode}
                        onChange={(e) => handlePaymentInfoChange('zipCode', e.target.value.replace(/\D/g, ''))}
                        maxLength={5}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Total */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total to Charge</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  AI Co-pilot will coordinate {retailers.length} separate transactions
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('review')} className="flex-1">
                Back to Review
              </Button>
              <Button 
                onClick={handlePurchase} 
                disabled={isProcessing || !isPaymentInfoValid()}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Activating...
                  </>
                ) : (
                  <>
                    <Bot className="h-4 w-4 mr-2" />
                    Activate AI Co-pilot
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* AI Processing Step */}
        {step === 'ai-processing' && (
          <div className="space-y-6">
            {/* Overall Progress */}
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative">
                    <Bot className="h-8 w-8 text-blue-600" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-800">AI Co-pilot Active</h3>
                    <p className="text-sm text-blue-600">{currentAiTask}</p>
                  </div>
                </div>
                <Progress value={aiProgress} className="h-3 mb-2" />
                <div className="text-sm text-blue-700">{aiProgress.toFixed(0)}% Complete</div>
              </CardContent>
            </Card>

            {/* Retailer Progress */}
            <div className="space-y-4">
              <h3 className="font-semibold">Retailer Purchase Status</h3>
              {retailerPurchases.map(purchase => (
                <Card key={purchase.retailer} className="border-2">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <ExternalLink className="h-5 w-5 text-muted-foreground" />
                          {purchase.status === 'completed' && (
                            <CheckCircle className="absolute -top-1 -right-1 h-3 w-3 text-green-600" />
                          )}
                          {purchase.status === 'processing' && (
                            <Loader2 className="absolute -top-1 -right-1 h-3 w-3 text-blue-600 animate-spin" />
                          )}
                          {purchase.status === 'retrying' && (
                            <RefreshCw className="absolute -top-1 -right-1 h-3 w-3 text-orange-600 animate-spin" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold">{purchase.retailer}</div>
                          <div className="text-sm text-muted-foreground">
                            {purchase.gifts.length} item{purchase.gifts.length !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={
                            purchase.status === 'completed' ? 'default' :
                            purchase.status === 'processing' ? 'secondary' :
                            purchase.status === 'retrying' ? 'destructive' :
                            'outline'
                          }
                          className="mb-1"
                        >
                          {purchase.status === 'completed' ? 'Complete' :
                           purchase.status === 'processing' ? 'Processing' :
                           purchase.status === 'retrying' ? 'Retrying' :
                           'Pending'}
                        </Badge>
                        {purchase.orderId && (
                          <div className="text-xs text-muted-foreground">
                            Order: {purchase.orderId}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>{purchase.currentStep}</span>
                        <span>{purchase.progress.toFixed(0)}%</span>
                      </div>
                      <Progress value={purchase.progress} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Alert>
              <Zap className="h-4 w-4" />
              <AlertDescription>
                <strong>AI Co-pilot is working:</strong> Please don't close this window. The AI is handling 
                authentication, cart management, and checkout across multiple retailers simultaneously.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Success Step */}
        {step === 'success' && (
          <div className="text-center py-8 space-y-6">
            <div className="space-y-4">
              <div className="relative">
                <CheckCircle className="h-16 w-16 mx-auto text-green-600" />
                <Bot className="absolute -bottom-1 -right-1 h-6 w-6 text-blue-600 bg-white rounded-full p-1" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-green-600 mb-2">All Orders Complete!</h3>
                <p className="text-muted-foreground">
                  AI Co-pilot successfully purchased {unpurchasedGifts.length} gifts from {retailers.length} retailers
                </p>
              </div>
            </div>

            <Card className="bg-green-50 border-green-200">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 text-green-800">
                    <Truck className="h-5 w-5" />
                    <span className="font-medium">All orders confirmed and processing</span>
                  </div>
                  <div className="text-sm text-green-700">
                    You'll receive confirmation emails from each retailer shortly.
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Purchase Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {retailerPurchases.map(purchase => (
                    <div key={purchase.retailer} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{purchase.retailer}</span>
                        <Badge variant="outline" className="text-xs">
                          {purchase.gifts.length} items
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          ${purchase.gifts.reduce((sum, gift) => sum + Number(gift.productPrice), 0).toFixed(2)}
                        </div>
                        {purchase.orderId && (
                          <div className="text-xs text-muted-foreground">
                            {purchase.orderId}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex justify-between font-bold">
                    <span>Total Charged</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button onClick={handleClose} className="w-full">
              <CheckCircle className="h-4 w-4 mr-2" />
              Complete
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};