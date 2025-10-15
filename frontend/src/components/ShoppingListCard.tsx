import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { MoreHorizontal, ShoppingCart, Calendar, DollarSign, Trash2, Edit } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ShoppingList } from '@/types/shoppingList';
import { deleteShoppingList } from '@/utils/shoppingListStorage';
import { showSuccess } from '@/utils/toast';

interface ShoppingListCardProps {
  list: ShoppingList;
  onListUpdated: () => void;
  onListClick: (list: ShoppingList) => void;
}

export const ShoppingListCard = ({ list, onListUpdated, onListClick }: ShoppingListCardProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  
  const completionPercentage = list.items.length > 0 
    ? Math.round((list.completedItems / list.items.length) * 100)
    : 0;

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${list.name}"?`)) return;
    
    setIsDeleting(true);
    try {
      deleteShoppingList(list.id);
      showSuccess(`Shopping list "${list.name}" deleted successfully!`);
      onListUpdated();
    } catch (error) {
      console.error('Error deleting list:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className={`hover:shadow-md transition-shadow cursor-pointer ${list.color || 'bg-white'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1" onClick={() => onListClick(list)}>
            <CardTitle className="text-lg line-clamp-1">{list.name}</CardTitle>
            {list.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {list.description}
              </p>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onListClick(list)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit List
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleDelete}
                disabled={isDeleting}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting ? 'Deleting...' : 'Delete List'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4" onClick={() => onListClick(list)}>
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{completionPercentage}%</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{list.items.length}</div>
              <div className="text-muted-foreground text-xs">Items</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">${list.totalEstimatedCost.toFixed(2)}</div>
              <div className="text-muted-foreground text-xs">Estimated</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">
                {list.updatedAt.toLocaleDateString()}
              </div>
              <div className="text-muted-foreground text-xs">Updated</div>
            </div>
          </div>
        </div>
        
        {/* Status Badge */}
        <div className="flex justify-between items-center">
          <Badge variant={completionPercentage === 100 ? 'default' : 'secondary'}>
            {completionPercentage === 100 ? 'Complete' : `${list.completedItems}/${list.items.length} Done`}
          </Badge>
          
          {list.items.length > 0 && (
            <span className="text-xs text-muted-foreground">
              {list.items.length - list.completedItems} remaining
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};