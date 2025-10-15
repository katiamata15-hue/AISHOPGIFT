import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Gift, DollarSign } from 'lucide-react';
import { createGiftList } from '@/utils/giftListStorage';
import { showSuccess } from '@/utils/toast';
import { occasionOptions } from '@/data/giftOptions';

interface CreateGiftListDialogProps {
  onListCreated: () => void;
}

export const CreateGiftListDialog = ({ onListCreated }: CreateGiftListDialogProps) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetBudget, setTargetBudget] = useState<number>(500);
  const [occasion, setOccasion] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    if (!name.trim() || targetBudget <= 0) return;
    
    setIsCreating(true);
    try {
      createGiftList(
        name.trim(), 
        description.trim(), 
        targetBudget,
        occasion || undefined
      );
      
      showSuccess(`Gift list "${name}" created successfully!`);
      
      // Reset form
      setName('');
      setDescription('');
      setTargetBudget(500);
      setOccasion('');
      setOpen(false);
      onListCreated();
    } catch (error) {
      console.error('Error creating gift list:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Gift List
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Create New Gift List
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">List Name *</label>
            <Input
              placeholder="e.g., Christmas 2024, Mom's Birthday"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Occasion</label>
            <Select value={occasion} onValueChange={setOccasion}>
              <SelectTrigger>
                <SelectValue placeholder="Select occasion (optional)" />
              </SelectTrigger>
              <SelectContent>
                {occasionOptions.map(option => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Budget Target *
            </label>
            <Input
              type="number"
              placeholder="500"
              value={targetBudget}
              onChange={(e) => setTargetBudget(Number(e.target.value))}
              min="1"
              step="10"
            />
            <p className="text-xs text-muted-foreground">
              You'll get alerts if spending exceeds this amount
            </p>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Description (Optional)</label>
            <Textarea
              placeholder="Add notes about this gift list..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={!name.trim() || targetBudget <= 0 || isCreating}
            >
              {isCreating ? 'Creating...' : 'Create List'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};