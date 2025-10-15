import { useState, useMemo, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Grid, List, Filter, Sparkles, Users, ArrowLeft } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { SearchFilters } from './SearchFilters';
import { GiftRecipientForm } from './GiftRecipientForm';
import { RecipientProfile } from './RecipientProfile';
import { SavedRecipients } from './SavedRecipients';
import { RecipientGiftContext } from './RecipientGiftContext';
import { Product, SearchFilters as SearchFiltersType } from '@/types/product';
import { GiftRecipient } from '@/types/giftRecipient';
import { mockProducts } from '@/data/mockProducts';
import { saveRecipient, getSavedRecipients } from '@/utils/recipientStorage';
import { addGiftToList, createGiftList, getGiftLists, addRecipientToList } from '@/utils/giftListStorage';
import { getRecipientGiftContext, isProductAlreadyAdded, getGiftByProductId } from '@/utils/giftListHelpers';
import { showSuccess } from '@/utils/toast';

interface GiftProductSearchProps {
  initialRecipient?: GiftRecipient;
  onBackToLists?: () => void;
}

export const GiftProductSearch = ({ initialRecipient, onBackToLists }: GiftProductSearchProps) => {
  const [recipient, setRecipient] = useState<GiftRecipient | null>(initialRecipient || null);
  const [showRecipientForm, setShowRecipientForm] = useState(false);
  const [showSavedRecipients, setShowSavedRecipients] = useState(!initialRecipient);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [giftContext, setGiftContext] = useState<any>(null);
  const [filters, setFilters] = useState<SearchFiltersType>({
    category: 'All Categories',
    minPrice: 0,
    maxPrice: 500,
    minRating: 0,
    sortBy: 'relevance'
  });

  // Check if we have saved recipients on load
  const hasSavedRecipients = getSavedRecipients().length > 0;

  useEffect(() => {
    if (initialRecipient) {
      setRecipient(initialRecipient);
      setShowSavedRecipients(false);
      updateFiltersForRecipient(initialRecipient);
      if (initialRecipient.interests.length > 0) {
        setSearchQuery(initialRecipient.interests[0].toLowerCase());
      }
    }
  }, [initialRecipient]);

  useEffect(() => {
    if (recipient) {
      const context = getRecipientGiftContext(recipient.id);
      setGiftContext(context);
    }
  }, [recipient]);

  const updateFiltersForRecipient = (newRecipient: GiftRecipient) => {
    setFilters(prev => ({
      ...prev,
      minPrice: newRecipient.budget.min,
      maxPrice: newRecipient.budget.max
    }));
  };

  const handleRecipientSet = (newRecipient: GiftRecipient) => {
    setRecipient(newRecipient);
    setShowRecipientForm(false);
    setShowSavedRecipients(false);
    updateFiltersForRecipient(newRecipient);
    
    // Save recipient for future use
    saveRecipient(newRecipient);
    
    // Generate search suggestions based on recipient
    if (newRecipient.interests.length > 0) {
      setSearchQuery(newRecipient.interests[0].toLowerCase());
    }
    
    showSuccess(`Now shopping for ${newRecipient.name}!`);
  };

  const handleRecipientSelect = (selectedRecipient: GiftRecipient) => {
    setRecipient(selectedRecipient);
    setShowSavedRecipients(false);
    updateFiltersForRecipient(selectedRecipient);
    
    if (selectedRecipient.interests.length > 0) {
      setSearchQuery(selectedRecipient.interests[0].toLowerCase());
    }
  };

  const handleCreateNew = () => {
    setShowRecipientForm(true);
    setShowSavedRecipients(false);
  };

  const handleBackToRecipients = () => {
    if (onBackToLists) {
      onBackToLists();
    } else {
      setShowSavedRecipients(true);
      setShowRecipientForm(false);
      setRecipient(null);
    }
  };

  const handleViewList = (listId: string) => {
    // This would navigate to the specific list - for now just show success
    showSuccess('List view functionality would open here');
  };

  // Enhanced filtering with recipient context
  const filteredProducts = useMemo(() => {
    let results = mockProducts.filter(product => {
      if (recipient) {
        const withinBudget = product.price >= recipient.budget.min && 
                            product.price <= recipient.budget.max;
        if (!withinBudget) return false;
      }

      const matchesSearch = searchQuery === '' || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = filters.category === 'All Categories' || 
        product.category === filters.category;
      const matchesPrice = product.price >= filters.minPrice && 
        product.price <= filters.maxPrice;
      const matchesRating = product.rating >= filters.minRating;

      return matchesSearch && matchesCategory && matchesPrice && matchesRating;
    });

    // Enhanced sorting with recipient context
    switch (filters.sortBy) {
      case 'price-low':
        results.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        results.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        results.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        results.sort((a, b) => b.id.localeCompare(a.id));
        break;
      default:
        if (recipient) {
          results.sort((a, b) => {
            const getRelevanceScore = (product: Product) => {
              const allPreferences = [
                ...recipient.interests,
                ...recipient.personality,
                ...recipient.style
              ].map(p => p.toLowerCase());

              const productKeywords = [
                product.name,
                product.description,
                product.category,
                ...product.tags
              ].join(' ').toLowerCase();

              return allPreferences.reduce((score, pref) => {
                return productKeywords.includes(pref.toLowerCase()) ? score + 1 : score;
              }, 0);
            };

            return getRelevanceScore(b) - getRelevanceScore(a);
          });
        }
        break;
    }

    return results;
  }, [searchQuery, filters, recipient]);

  const handleAddToCart = (product: Product) => {
    const recipientName = recipient ? ` for ${recipient.name}` : '';
    showSuccess(`Added ${product.name}${recipientName} to cart!`);
  };

  const handleAddToWishlist = (product: Product) => {
    if (!recipient) {
      showSuccess(`Added ${product.name} to wishlist!`);
      return;
    }

    // Find or create a gift list for this recipient
    const existingLists = getGiftLists();
    let giftList = existingLists.find(list => 
      list.recipients.some(r => r.id === recipient.id)
    );
    
    if (!giftList) {
      // Create a new list for this recipient
      giftList = createGiftList(
        `Gifts for ${recipient.name}`,
        `Gift ideas for ${recipient.name}`,
        recipient.budget.max * 2 // Default budget
      );
      
      // Add recipient to the new list
      addRecipientToList(giftList.id, recipient);
      
      // Reload the list to get the updated version
      const updatedLists = getGiftLists();
      giftList = updatedLists.find(l => l.id === giftList!.id) || giftList;
    }
    
    // Add the gift to the list
    addGiftToList(giftList.id, product, recipient.id);
    
    // Update gift context
    const newContext = getRecipientGiftContext(recipient.id);
    setGiftContext(newContext);
    
    showSuccess(`Added ${product.name} to ${recipient.name}'s gift list!`);
  };

  const clearFilters = () => {
    setFilters({
      category: 'All Categories',
      minPrice: recipient?.budget.min || 0,
      maxPrice: recipient?.budget.max || 500,
      minRating: 0,
      sortBy: 'relevance'
    });
    setSearchQuery('');
  };

  const getSuggestionChips = () => {
    if (!recipient) return [];
    
    const suggestions = [];
    if (recipient.interests.length > 0) {
      suggestions.push(...recipient.interests.slice(0, 3));
    }
    if (recipient.occasion) {
      suggestions.push(`${recipient.occasion} gifts`);
    }
    return suggestions.slice(0, 4);
  };

  // Show saved recipients or form if no recipient is selected
  if (!recipient) {
    if (showRecipientForm) {
      return (
        <div className="container mx-auto px-4 py-6">
          <div className="mb-4">
            <Button variant="outline" onClick={() => setShowRecipientForm(false)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Recipients
            </Button>
          </div>
          <GiftRecipientForm 
            onRecipientSet={handleRecipientSet}
          />
        </div>
      );
    }

    if (showSavedRecipients && hasSavedRecipients) {
      return (
        <div className="container mx-auto px-4 py-6">
          <SavedRecipients 
            onRecipientSelect={handleRecipientSelect}
            onCreateNew={handleCreateNew}
          />
        </div>
      );
    }

    // First time user - show form directly
    return (
      <div className="container mx-auto px-4 py-6">
        <GiftRecipientForm 
          onRecipientSet={handleRecipientSet}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Recipient Profile */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Button variant="outline" onClick={handleBackToRecipients}>
            {onBackToLists ? (
              <>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to List
              </>
            ) : (
              <>
                <Users className="h-4 w-4 mr-2" />
                All Recipients
              </>
            )}
          </Button>
        </div>
        <RecipientProfile 
          recipient={recipient} 
          onEdit={() => setShowRecipientForm(true)} 
        />
      </div>

      {/* Existing Gift Context */}
      {giftContext && (
        <RecipientGiftContext
          recipient={recipient}
          giftContext={giftContext}
          onViewList={handleViewList}
        />
      )}

      {/* Search Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Perfect Gifts for {recipient.name}</h1>
        </div>
        
        {/* Search Bar */}
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={`Search gifts for ${recipient.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        {/* Suggestion Chips */}
        {getSuggestionChips().length > 0 && (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm text-muted-foreground">Try:</span>
            {getSuggestionChips().map((suggestion, index) => (
              <Badge
                key={index}
                variant="outline"
                className="cursor-pointer hover:bg-primary/10"
                onClick={() => setSearchQuery(suggestion.toLowerCase())}
              >
                {suggestion}
              </Badge>
            ))}
          </div>
        )}

        {/* Results Info and View Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground">
              {filteredProducts.length} gifts found within ${recipient.budget.min}-${recipient.budget.max}
            </span>
            {searchQuery && (
              <Badge variant="secondary">
                Searching for: "{searchQuery}"
              </Badge>
            )}
            {giftContext && giftContext.existingGifts.length > 0 && (
              <Badge variant="outline" className="text-blue-600">
                {giftContext.existingGifts.length} already in lists
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Filters Sidebar */}
        {showFilters && (
          <div className="w-80 flex-shrink-0">
            <SearchFilters
              filters={filters}
              onFiltersChange={setFilters}
              onClearFilters={clearFilters}
            />
          </div>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No gifts found</p>
                <p className="text-sm">Try adjusting your search or budget range</p>
              </div>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className={
              viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'space-y-4'
            }>
              {filteredProducts.map((product) => {
                const isAlreadyAdded = recipient ? isProductAlreadyAdded(product.id, recipient.id) : false;
                const existingGift = recipient ? getGiftByProductId(product.id, recipient.id) : null;
                const existingGiftStatus = existingGift?.purchased ? 'purchased' : 'planned';

                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onAddToWishlist={handleAddToWishlist}
                    isAlreadyAdded={isAlreadyAdded}
                    existingGiftStatus={existingGiftStatus}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};