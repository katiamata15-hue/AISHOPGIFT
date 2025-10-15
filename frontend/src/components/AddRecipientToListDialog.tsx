import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, User, DollarSign, Calendar } from 'lucide-react';
import { GiftRecipient } from '@/types/giftRecipient';
import { getSavedRecipients } from '@/utils/recipientStorage';

interface AddRecipientToListDialogProps {
  onRecipientSelect: (recipient: GiftRecipient) => void;
  onCreateNew: () => void;
}

export const AddRecipientToListDialog = ({ onRecipientSelect, onCreateNew }: AddRecipientToListDialogProps) => {
  const [open, setOpen] = useState(false);
  const [recipients, setRecipients] = useState<GiftRecipient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (open) {
      const saved = getSavedRecipients();
      setRecipients(saved);
    }
  }, [open]);

  const filteredRecipients = recipients.filter(recipient =>
    recipient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipient.relationship.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (recipient.occasion && recipient.occasion.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelect = (recipient: GiftRecipient) => {
    onRecipientSelect(recipient);
    setOpen(false);
    setSearchQuery('');
  };

  const handleCreateNew = () => {
    setOpen(false);
    onCreateNew();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Recipient
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Add Recipient to List
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden flex flex-col space-y-4">
          {/* Create New Button */}
          <Button onClick={handleCreateNew} variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Create New Recipient
          </Button>

          {recipients.length > 0 && (
            <>
              <div className="text-sm font-medium">Or select from saved recipients:</div>
              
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

              {/* Recipients List */}
              <div className="flex-1 overflow-y-auto space-y-3">
                {filteredRecipients.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchQuery ? 'No recipients match your search' : 'No saved recipients found'}
                  </div>
                ) : (
                  filteredRecipients.map((recipient) => (
                    <Card key={recipient.id} className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4" onClick={() => handleSelect(recipient)}>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold">{recipient.name}</h3>
                            <p className="text-sm text-muted-foreground">{recipient.relationship}</p>
                          </div>
                        </div>

                        <div className="space-y-2 mb-3">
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

                        {/* Interests Preview */}
                        {recipient.interests.length > 0 && (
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
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </>
          )}

          {recipients.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No saved recipients found.</p>
              <p className="text-sm">Create your first recipient to get started.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};