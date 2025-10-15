import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Gift, User, DollarSign, Calendar, Heart, Camera } from 'lucide-react';
import { GiftRecipient } from '@/types/giftRecipient';
import { CSSAvatar } from './CSSAvatar';

interface RecipientProfileProps {
  recipient: GiftRecipient;
  onEdit: () => void;
}

export const RecipientProfile = ({ recipient, onEdit }: RecipientProfileProps) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <CSSAvatar
                name={recipient.name}
                id={recipient.id}
                size={64}
                className="border-4 border-primary/20"
              />
              
              {recipient.profilePictureSource && (
                <div className="absolute -bottom-1 -right-1">
                  <Badge variant="secondary" className="text-xs">
                    {recipient.profilePictureSource === 'social-media' ? (
                      <Camera className="h-3 w-3 mr-1" />
                    ) : recipient.profilePictureSource === 'ai-generated' ? (
                      '🤖'
                    ) : (
                      '📁'
                    )}
                    {recipient.profilePictureSource === 'social-media' ? 'Social' : 
                     recipient.profilePictureSource === 'ai-generated' ? 'AI' : 'Upload'}
                  </Badge>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Shopping for {recipient.name}</CardTitle>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Basic Info */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{recipient.relationship}</div>
              {recipient.age && (
                <div className="text-sm text-muted-foreground">Age {recipient.age}</div>
              )}
            </div>
          </div>

          {/* Budget */}
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">${recipient.budget.min} - ${recipient.budget.max}</div>
              <div className="text-sm text-muted-foreground">Budget</div>
            </div>
          </div>

          {/* Occasion */}
          {recipient.occasion && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="font-medium">{recipient.occasion}</div>
                <div className="text-sm text-muted-foreground">Occasion</div>
              </div>
            </div>
          )}

          {/* Total Preferences */}
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">
                {recipient.interests.length + recipient.personality.length + recipient.style.length}
              </div>
              <div className="text-sm text-muted-foreground">Preferences</div>
            </div>
          </div>
        </div>

        {/* Interests */}
        {recipient.interests.length > 0 && (
          <div>
            <span className="text-sm font-medium text-muted-foreground">Interests</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {recipient.interests.map(interest => (
                <Badge key={interest} variant="secondary" className="text-xs">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Personality & Style */}
        {(recipient.personality.length > 0 || recipient.style.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recipient.personality.length > 0 && (
              <div>
                <span className="text-sm font-medium text-muted-foreground">Personality</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {recipient.personality.map(trait => (
                    <Badge key={trait} variant="outline" className="text-xs">
                      {trait}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {recipient.style.length > 0 && (
              <div>
                <span className="text-sm font-medium text-muted-foreground">Style</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {recipient.style.map(style => (
                    <Badge key={style} variant="outline" className="text-xs">
                      {style}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        {recipient.notes && (
          <div>
            <span className="text-sm font-medium text-muted-foreground">Notes</span>
            <p className="text-sm mt-1 p-2 bg-muted rounded-md">{recipient.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};