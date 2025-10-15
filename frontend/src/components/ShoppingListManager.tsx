import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Grid, List as ListIcon, Filter } from 'lucide-react';
import { ShoppingListCard } from './ShoppingListCard';
import { CreateListDialog } from './CreateListDialog';
import { ShoppingList } from '@/types/shoppingList';
import { getShoppingLists } from '@/utils/shoppingListStorage';

interface ShoppingListManagerProps {
  onListSelect?: (list: ShoppingList) => void;
}

export const ShoppingListManager = ({ onListSelect }: ShoppingListManagerProps) => {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    loadLists();
  }, []);

  const loadLists = () => {
    const loadedLists = getShoppingLists();
    setLists(loadedLists);
  };

  const filteredLists = lists.filter(list => {
    // Text search
    const matchesSearch = searchQuery === '' || 
      list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (list.description && list.description.toLowerCase().includes(searchQuery.toLowerCase()));

    // Status filter
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'completed' && list.completedItems === list.items.length && list.items.length > 0) ||
      (filterStatus === 'active' && (list.completedItems < list.items.length || list.items.length === 0));

    return matchesSearch && matchesStatus;
  });

  const handleListClick = (list: ShoppingList) => {
    if (onListSelect) {
      onListSelect(list);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">Shopping Lists</h1>
          <CreateListDialog onListCreated={loadLists} />
        </div>
        
        {/* Search and Filters */}
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search shopping lists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={filterStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('all')}
            >
              All
            </Button>
            <Button
              variant={filterStatus === 'active' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('active')}
            >
              Active
            </Button>
            <Button
              variant={filterStatus === 'completed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('completed')}
            >
              Completed
            </Button>
          </div>
        </div>

        {/* Results Info and View Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground">
              {filteredLists.length} list{filteredLists.length !== 1 ? 's' : ''} found
            </span>
            {searchQuery && (
              <Badge variant="secondary">
                Searching for: "{searchQuery}"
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
              <ListIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Lists Grid */}
      <div className="space-y-6">
        {filteredLists.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <ListIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              {lists.length === 0 ? (
                <>
                  <p className="text-lg">No shopping lists yet</p>
                  <p className="text-sm">Create your first shopping list to get started</p>
                </>
              ) : (
                <>
                  <p className="text-lg">No lists found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </>
              )}
            </div>
            {lists.length === 0 && (
              <CreateListDialog onListCreated={loadLists} />
            )}
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {filteredLists.map((list) => (
              <ShoppingListCard
                key={list.id}
                list={list}
                onListUpdated={loadLists}
                onListClick={handleListClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};