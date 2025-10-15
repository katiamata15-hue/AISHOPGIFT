import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Gift, 
  Users, 
  DollarSign, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  MoreHorizontal,
  Trash2,
  Edit
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { GiftList } from '@/types/giftList';
import { getListAlerts, deleteGiftList } from '@/utils/giftListStorage';
import { showSuccess } from '@/utils/toast';

interface GiftListCardProps {
  list: GiftList;
  onListClick: (list: GiftList) => void;
  onListUpdated: () => void;
}

export const GiftListCard = ({ list, onListClick, onListUpdated }: GiftListCardProps) => {
  const alerts = getListAlerts(list);
  const totalEstimatedCost = (list as any).totalEstimatedCost || 0;
  const budgetProgress = Math.min((totalEstimatedCost / list.targetBudget) * 100, 100);
  const completionPercentage = list.recipients.length > 0 
    ? Math.round(((list.recipients.length - list.recipientsWithoutGifts) / list.recipients.length) * 100)
    : 0;

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${list.name}"?`)) return;
    
    try {
      deleteGiftList(list.id);
      showSuccess(`Gift list "${list.name}" deleted successfully!`);
      onListUpdated();
    } catch (error) {
      console.error('Error deleting list:', error);
    }
  };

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

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1" onClick={() => onListClick(list)}>
            <CardTitle className="text-lg line-clamp-1 flex items-center gap-2">
              <Gift className="h-5 w-5 text-primary" />
              {list.name}
            </CardTitle>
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
                Manage List
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleDelete}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete List
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4" onClick={() => onListClick(list)}>
        {/* Alerts */}
        {alerts.map((alert, index) => (
          <Alert key={index} variant={getAlertVariant(alert.severity)} className="py-2">
            <div className="flex items-center gap-2">
              {getAlertIcon(alert.type)}
              <AlertDescription className="text-sm">
                {alert.message}
              </AlertDescription>
            </div>
          </Alert>
        ))}

        {/* Budget Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total Planned</span>
            <span className={`font-medium ${list.isOverBudget ? 'text-red-600' : 'text-blue-600'}`}>
              ${totalEstimatedCost.toFixed(2)} / ${list.targetBudget.toFixed(2)}
            </span>
          </div>
          <Progress 
            value={budgetProgress} 
            className={`h-2 ${list.isOverBudget ? '[&>div]:bg-red-500' : '[&>div]:bg-blue-500'}`}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {list.totalSpent > 0 && (
              <span>${list.totalSpent.toFixed(2)} purchased</span>
            )}
            <span>
              {totalEstimatedCost > list.targetBudget 
                ? `$${(totalEstimatedCost - list.targetBudget).toFixed(2)} over`
                : `$${(list.targetBudget - totalEstimatedCost).toFixed(2)} remaining`
              }
            </span>
          </div>
        </div>

        {/* Recipients Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Gift Progress</span>
            <span className="font-medium">{completionPercentage}% Complete</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{list.recipients.length}</div>
              <div className="text-muted-foreground text-xs">Recipients</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{list.gifts.length}</div>
              <div className="text-muted-foreground text-xs">Gifts</div>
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
        
        {/* Status Badges */}
        <div className="flex flex-wrap gap-2">
          {list.occasion && (
            <Badge variant="outline" className="text-xs">
              {list.occasion}
            </Badge>
          )}
          
          {list.recipientsWithoutGifts > 0 && (
            <Badge variant="secondary" className="text-xs">
              {list.recipientsWithoutGifts} missing gifts
            </Badge>
          )}
          
          {list.isOverBudget && (
            <Badge variant="destructive" className="text-xs">
              Over Budget
            </Badge>
          )}
          
          {completionPercentage === 100 && list.recipients.length > 0 && (
            <Badge className="text-xs bg-green-600 hover:bg-green-700">
              Complete
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};