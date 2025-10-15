import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Grid, List as ListIcon, Filter } from 'lucide-react';
import { GiftListCard } from './GiftListCard';
import { CreateGiftListDialog } from './CreateGiftListDialog';
import { GiftList } from '@/types/giftList';
import { getGiftLists } from '@/utils/giftListStorage';

interface GiftListDashboardProps {
  onListSelect?: (list: GiftList) => void;
}

export const GiftListDashboard = ({ onListSelect }: GiftListDashboardProps) => {
  const [lists, setLists] = useState<GiftList[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterStatus, setFilterStatus] = useState<'all' | 'complete' | 'incomplete' | 'over-budget'>('all');

  useEffect(() => {
    loadLists();
  }, []);

  const loadLists = () => {
    const loadedLists = getGiftLists();
    setLists(loadedLists);
  };

  const filteredLists = lists.filter(list => {
    // Text search
    const matchesSearch = searchQuery === '' || 
      list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (list.description && list.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (list.occasion && list.occasion.toLowerCase().includes(searchQuery.toLowerCase()));

    // Status filter
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'complete' && list.recipientsWithoutGifts === 0 && list.recipients.length > 0) ||
      (filterStatus === 'incomplete' && list.recipientsWithoutGifts > 0) ||
      (filterStatus === 'over-budget' && list.isOverBudget);

    return matchesSearch && matchesStatus;
  });

  const handleListClick = (list: GiftList) => {
    if (onListSelect) {
      onListSelect(list);
    }
  };

  const totalBudget = lists.reduce((sum, list) => sum + list.targetBudget, 0);
  const totalSpent = lists.reduce((sum, list) => sum + list.totalSpent, 0);
  const totalRecipients = lists.reduce((sum, list) => sum + list.recipients.length, 0);
  const totalMissingGifts = lists.reduce((sum, list) => sum + list.recipientsWithoutGifts, 0);

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">Gift Lists</h1>
          <CreateGiftListDialog onListCreated={loadLists} />
        </div>

        {/* Summary Stats */}
        {lists.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-card p-4 rounded-lg border">
              <div className="text-2xl font-bold">{lists.length}</div>
              <div className="text-sm text-muted-foreground">Gift Lists</div>
            </div>
            <div className="bg-card p-4 rounded-lg border">
              <div className="text-2xl font-bold">{totalRecipients}</div>
              <div className="text-sm text-muted-foreground">Recipients</div>
            </div>
            <div className="bg-card p-4 rounded-lg border">
              <div className="text-2xl font-bold">${totalSpent.toFixed(0)}</div>
              <div className="text-sm text-muted-foreground">Total Spent</div>
            </div>
            <div className="bg-card p-4 rounded-lg border">
              <div className={`text-2xl font-bold ${totalMissingGifts > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                {totalMissingGifts}
              </div>
              <div className="text-sm text-muted-foreground">Missing Gifts</div>
            </div>
          </div>
        )}
        
        {/* Search and Filters */}
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search gift lists..."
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
              variant={filterStatus === 'incomplete' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('incomplete')}
            >
              Incomplete
            </Button>
            <Button
              variant={filterStatus === 'complete' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('complete')}
            >
              Complete
            </Button>
            <Button
              variant={filterStatus === 'over-budget' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('over-budget')}
            >
              Over Budget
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
                  <p className="text-lg">No gift lists yet</p>
                  <p className="text-sm">Create your first gift list to get started</p>
                </>
              ) : (
                <>
                  <p className="text-lg">No lists found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </>
              )}
            </div>
            {lists.length === 0 && (
              <CreateGiftListDialog onListCreated={loadLists} />
            )}
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {filteredLists.map((list) => (
              <GiftListCard
                key={list.id}
                list={list}
                onListClick={handleListClick}
                onListUpdated={loadLists}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};