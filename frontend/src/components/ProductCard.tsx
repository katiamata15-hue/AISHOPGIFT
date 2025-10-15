import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Star, ShoppingCart, Heart, ExternalLink, Check } from 'lucide-react';
import { Product } from '@/types/product';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onAddToWishlist?: (product: Product) => void;
  isAlreadyAdded?: boolean;
  existingGiftStatus?: 'planned' | 'purchased';
}

export const ProductCard = ({ 
  product, 
  onAddToCart, 
  onAddToWishlist, 
  isAlreadyAdded = false,
  existingGiftStatus
}: ProductCardProps) => {
  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Simulate different sources based on category
  const getSimulatedSource = (category: string) => {
    const sourceMap: { [key: string]: string } = {
      'Electronics': 'Amazon',
      'Home & Kitchen': 'Amazon',
      'Books': 'Amazon',
      'Sports & Outdoors': 'Amazon',
      'Arts & Crafts': 'Etsy',
      'Jewelry': 'Etsy',
      'Beauty': 'Target',
      'Clothing': 'Target',
      'Toys & Games': 'Target',
      'Pet Supplies': 'Target',
      'Garden & Outdoor': 'Pinterest Shop',
      'Music': 'Guitar Center',
      'Education': 'Coursera'
    };
    return sourceMap[category] || 'Online Store';
  };

  const source = getSimulatedSource(product.category);

  // Determine if we're in gift shopping mode (when onAddToWishlist is provided)
  const isGiftShopping = !!onAddToWishlist;

  return (
    <Card className={`group hover:shadow-lg transition-shadow duration-200 ${isAlreadyAdded ? 'ring-2 ring-blue-200' : ''}`}>
      <CardContent className="p-4">
        <div className="relative mb-3">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover rounded-md bg-gray-100"
          />
          
          {/* Existing badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discountPercentage > 0 && (
              <Badge className="bg-red-500 hover:bg-red-600">
                -{discountPercentage}%
              </Badge>
            )}
            {isAlreadyAdded && (
              <Badge 
                className={`${
                  existingGiftStatus === 'purchased' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {existingGiftStatus === 'purchased' ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    Purchased
                  </>
                ) : (
                  'In List'
                )}
              </Badge>
            )}
          </div>

          {!product.inStock && (
            <Badge variant="secondary" className="absolute top-2 right-2">
              Out of Stock
            </Badge>
          )}
          
          {/* Heart icon for wishlist - only show when in gift shopping mode and not already added */}
          {isGiftShopping && !isAlreadyAdded && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white"
              onClick={() => onAddToWishlist?.(product)}
            >
              <Heart className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              {product.category}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <ExternalLink className="h-3 w-3" />
              <span>{source}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{product.brand}</span>
          </div>
          
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <p className="text-xs text-muted-foreground line-clamp-2">
            {product.description}
          </p>
          
          <div className="flex items-center gap-1">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {product.rating} ({product.reviewCount})
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">${product.price}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        {isGiftShopping ? (
          // Gift shopping mode - only show gift list button
          <Button
            className="w-full"
            onClick={() => onAddToWishlist?.(product)}
            disabled={!product.inStock || isAlreadyAdded}
          >
            {isAlreadyAdded ? (
              existingGiftStatus === 'purchased' ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Already Purchased
                </>
              ) : (
                'Already in Gift List'
              )
            ) : (
              <>
                <Heart className="h-4 w-4 mr-2" />
                {product.inStock ? 'Add to Gift List' : 'Out of Stock'}
              </>
            )}
          </Button>
        ) : (
          // Regular shopping mode - show cart button
          <Button
            className="w-full"
            onClick={() => onAddToCart?.(product)}
            disabled={!product.inStock}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};