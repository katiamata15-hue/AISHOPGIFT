import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Gift, Heart, User, DollarSign, Sparkles, Download, Edit, Camera, Wand2, RefreshCw } from 'lucide-react';
import { GiftRecipient } from '@/types/giftRecipient';
import { SocialMediaImport } from './SocialMediaImport';
import { CSSAvatar } from './CSSAvatar';
import { generateAvatarVariations, generatePersonalizedAvatar, generateRelationshipAvatar } from '@/utils/avatarGenerator';
import { 
  relationshipOptions, 
  occasionOptions, 
  interestCategories, 
  personalityTraits, 
  stylePreferences,
  budgetPresets 
} from '@/data/giftOptions';

interface GiftRecipientFormProps {
  onRecipientSet: (recipient: GiftRecipient) => void;
  initialRecipient?: GiftRecipient;
}

export const GiftRecipientForm = ({ onRecipientSet, initialRecipient }: GiftRecipientFormProps) => {
  const [showSocialImport, setShowSocialImport] = useState(!initialRecipient);
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [avatarOptions, setAvatarOptions] = useState<string[]>([]);
  const [formData, setFormData] = useState<Partial<GiftRecipient>>({
    name: initialRecipient?.name || '',
    relationship: initialRecipient?.relationship || '',
    age: initialRecipient?.age,
    gender: initialRecipient?.gender,
    interests: initialRecipient?.interests || [],
    hobbies: initialRecipient?.hobbies || [],
    personality: initialRecipient?.personality || [],
    style: initialRecipient?.style || [],
    budget: initialRecipient?.budget || { min: 25, max: 100 },
    occasion: initialRecipient?.occasion || '',
    notes: initialRecipient?.notes || '',
    profilePicture: initialRecipient?.profilePicture || '',
    profilePictureSource: initialRecipient?.profilePictureSource || undefined
  });

  const [customBudget, setCustomBudget] = useState(false);

  const handleSocialImport = (importedData: Partial<GiftRecipient>) => {
    setFormData(prev => ({
      ...prev,
      ...importedData,
      // Merge interests instead of replacing
      interests: [...(prev.interests || []), ...(importedData.interests || [])].filter((item, index, arr) => arr.indexOf(item) === index)
    }));
    setShowSocialImport(false);
  };

  const handleSkipSocialImport = () => {
    setShowSocialImport(false);
  };

  const handleGenerateAvatar = async () => {
    if (!formData.name) return;
    
    setIsGeneratingAvatar(true);
    
    // Generate multiple sophisticated avatar options
    const variations = generateAvatarVariations(formData.name, 8);
    setAvatarOptions(variations);
    
    // Simulate AI avatar generation delay
    setTimeout(() => {
      // Generate personalized avatar based on current form data
      let generatedAvatar;
      
      if (formData.personality && formData.personality.length > 0 && formData.interests && formData.interests.length > 0) {
        generatedAvatar = generatePersonalizedAvatar(formData.name!, formData.personality, formData.interests);
      } else if (formData.relationship) {
        generatedAvatar = generateRelationshipAvatar(formData.name!, formData.relationship);
      } else {
        generatedAvatar = `css-avatar:${formData.name}|enhanced`;
      }
      
      setFormData(prev => ({
        ...prev,
        profilePicture: generatedAvatar,
        profilePictureSource: 'ai-generated'
      }));
      
      setIsGeneratingAvatar(false);
    }, 1500);
  };

  const updateField = (field: keyof GiftRecipient, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-generate personalized avatar when key characteristics change
    if ((field === 'name' || field === 'relationship' || field === 'personality' || field === 'interests') && value) {
      const updatedData = { ...formData, [field]: value };
      
      let avatar;
      if (field === 'name' && value.trim()) {
        if (updatedData.relationship) {
          avatar = generateRelationshipAvatar(value.trim(), updatedData.relationship);
        } else {
          avatar = `css-avatar:${value.trim()}|auto-generated`;
        }
      } else if (field === 'relationship' && updatedData.name) {
        avatar = generateRelationshipAvatar(updatedData.name, value);
      } else if ((field === 'personality' || field === 'interests') && updatedData.name && updatedData.personality && updatedData.interests) {
        avatar = generatePersonalizedAvatar(updatedData.name, updatedData.personality, updatedData.interests);
      }
      
      if (avatar) {
        setFormData(prev => ({
          ...prev,
          profilePicture: avatar,
          profilePictureSource: 'ai-generated'
        }));
      }
    }
  };

  const selectAvatarOption = (avatarUrl: string) => {
    setFormData(prev => ({
      ...prev,
      profilePicture: avatarUrl,
      profilePictureSource: 'ai-generated'
    }));
    setAvatarOptions([]);
  };

  const toggleArrayItem = (field: 'interests' | 'hobbies' | 'personality' | 'style', item: string) => {
    const currentArray = formData[field] || [];
    const newArray = currentArray.includes(item)
      ? currentArray.filter(i => i !== item)
      : [...currentArray, item];
    updateField(field, newArray);
  };

  const setBudgetPreset = (preset: { min: number; max: number }) => {
    updateField('budget', preset);
    setCustomBudget(false);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.relationship) return;

    const recipientId = initialRecipient?.id || Date.now().toString();
    
    // Generate final personalized avatar if not already set
    let finalAvatar = formData.profilePicture;
    if (!finalAvatar && formData.name) {
      if (formData.personality && formData.personality.length > 0 && formData.interests && formData.interests.length > 0) {
        finalAvatar = generatePersonalizedAvatar(formData.name, formData.personality, formData.interests);
      } else if (formData.relationship) {
        finalAvatar = generateRelationshipAvatar(formData.name, formData.relationship);
      } else {
        finalAvatar = `css-avatar:${formData.name}|${recipientId}`;
      }
    }
    
    const recipient: GiftRecipient = {
      id: recipientId,
      name: formData.name!,
      relationship: formData.relationship!,
      age: formData.age,
      gender: formData.gender,
      interests: formData.interests || [],
      hobbies: formData.hobbies || [],
      personality: formData.personality || [],
      style: formData.style || [],
      budget: formData.budget || { min: 25, max: 100 },
      occasion: formData.occasion,
      notes: formData.notes,
      profilePicture: finalAvatar,
      profilePictureSource: 'ai-generated',
      createdAt: initialRecipient?.createdAt || new Date()
    };

    onRecipientSet(recipient);
  };

  const isValid = formData.name && formData.relationship;

  // Show social import screen first for new recipients
  if (showSocialImport && !initialRecipient) {
    return (
      <div className="container mx-auto px-4 py-6">
        <SocialMediaImport 
          onImportComplete={handleSocialImport}
          onSkip={handleSkipSocialImport}
        />
      </div>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Gift className="h-6 w-6 text-primary" />
          <CardTitle className="text-2xl">
            {initialRecipient ? 'Edit Recipient' : 'Who are you shopping for?'}
          </CardTitle>
        </div>
        <p className="text-muted-foreground">
          {initialRecipient 
            ? 'Update recipient information and preferences'
            : 'Tell us about the gift recipient to get personalized recommendations'
          }
        </p>
        
        {/* Social Import Option for New Recipients */}
        {!initialRecipient && (
          <div className="mt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowSocialImport(true)}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Import from Social Media
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-8">
        {/* Show imported data notice */}
        {formData.name && formData.interests && formData.interests.length > 0 && !initialRecipient && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Download className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-800">Information Imported!</span>
            </div>
            <p className="text-sm text-green-700">
              We've pre-filled some information from social media. You can edit or add more details below.
            </p>
          </div>
        )}

        {/* Enhanced Profile Picture Section */}
        <div className="space-y-4">
          <Label className="flex items-center gap-2 text-lg">
            <Camera className="h-5 w-5" />
            Profile Picture
          </Label>
          
          <div className="flex items-center gap-6">
            <div className="relative">
              {formData.name ? (
                <CSSAvatar
                  name={formData.name}
                  id={formData.profilePicture?.includes('|') ? formData.profilePicture.split('|')[1] : undefined}
                  size={96}
                  className="border-4 border-primary/20 shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center border-4 border-gray-300 shadow-lg">
                  <User className="h-8 w-8 text-white" />
                </div>
              )}
              
              {formData.profilePictureSource && (
                <div className="absolute -bottom-1 -right-1">
                  <Badge variant="secondary" className="text-xs">
                    🤖 AI Enhanced
                  </Badge>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleGenerateAvatar}
                disabled={!formData.name || isGeneratingAvatar}
                className="flex items-center gap-2"
              >
                {isGeneratingAvatar ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    Generate Avatar Styles
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                {formData.name 
                  ? 'Generate personalized avatar styles based on their characteristics'
                  : 'Enter a name first to generate personalized avatars'
                }
              </p>
            </div>
          </div>

          {/* Enhanced Avatar Options */}
          {avatarOptions.length > 0 && formData.name && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Choose a personalized style:</Label>
              <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                {avatarOptions.map((avatarUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => selectAvatarOption(avatarUrl)}
                    className="border-2 border-gray-300 hover:border-primary transition-colors rounded-full hover:scale-105 transform duration-200"
                    title={`Style ${index + 1}`}
                  >
                    <CSSAvatar
                      name={formData.name!}
                      id={avatarUrl.split('|')[1]}
                      size={48}
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Each style is generated based on their personality and interests
              </p>
            </div>
          )}
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Name *
            </Label>
            <Input
              id="name"
              placeholder="e.g., Sarah, Mom, My best friend"
              value={formData.name}
              onChange={(e) => updateField('name', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Relationship *</Label>
            <Select value={formData.relationship} onValueChange={(value) => updateField('relationship', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select relationship" />
              </SelectTrigger>
              <SelectContent>
                {relationshipOptions.map(option => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Age (Optional)</Label>
            <Input
              type="number"
              placeholder="e.g., 25"
              value={formData.age || ''}
              onChange={(e) => updateField('age', e.target.value ? parseInt(e.target.value) : undefined)}
            />
          </div>

          <div className="space-y-2">
            <Label>Gender (Optional)</Label>
            <Select value={formData.gender} onValueChange={(value) => updateField('gender', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="non-binary">Non-binary</SelectItem>
                <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Occasion</Label>
            <Select value={formData.occasion} onValueChange={(value) => updateField('occasion', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select occasion" />
              </SelectTrigger>
              <SelectContent>
                {occasionOptions.map(option => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Budget */}
        <div className="space-y-4">
          <Label className="flex items-center gap-2 text-lg">
            <DollarSign className="h-5 w-5" />
            Budget Range
          </Label>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {budgetPresets.map((preset, index) => (
              <Button
                key={index}
                variant={
                  formData.budget?.min === preset.min && formData.budget?.max === preset.max && !customBudget
                    ? 'default' 
                    : 'outline'
                }
                size="sm"
                onClick={() => setBudgetPreset(preset)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="custom-budget"
                checked={customBudget}
                onChange={(e) => setCustomBudget(e.target.checked)}
              />
              <Label htmlFor="custom-budget">Custom budget range</Label>
            </div>
            
            {customBudget && (
              <div className="space-y-3">
                <Slider
                  value={[formData.budget?.min || 0, formData.budget?.max || 100]}
                  onValueChange={([min, max]) => updateField('budget', { min, max })}
                  max={1000}
                  min={0}
                  step={5}
                  className="w-full"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>${formData.budget?.min || 0}</span>
                  <span>${formData.budget?.max || 100}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interests & Hobbies */}
        <div className="space-y-4">
          <Label className="flex items-center gap-2 text-lg">
            <Heart className="h-5 w-5" />
            Interests & Hobbies
          </Label>
          <p className="text-sm text-muted-foreground">Select what they love (helps us find perfect gifts and generate better avatars)</p>
          
          <div className="flex flex-wrap gap-2">
            {interestCategories.map(interest => (
              <Badge
                key={interest}
                variant={formData.interests?.includes(interest) ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-primary/10"
                onClick={() => toggleArrayItem('interests', interest)}
              >
                {interest}
              </Badge>
            ))}
          </div>
        </div>

        {/* Personality */}
        <div className="space-y-4">
          <Label className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5" />
            Personality & Style
          </Label>
          <p className="text-sm text-muted-foreground">What describes them best? (influences avatar style)</p>
          
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-medium">Personality Traits</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {personalityTraits.map(trait => (
                  <Badge
                    key={trait}
                    variant={formData.personality?.includes(trait) ? 'default' : 'outline'}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => toggleArrayItem('personality', trait)}
                  >
                    {trait}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Style Preferences</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {stylePreferences.map(style => (
                  <Badge
                    key={style}
                    variant={formData.style?.includes(style) ? 'default' : 'outline'}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => toggleArrayItem('style', style)}
                  >
                    {style}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Notes */}
        <div className="space-y-2">
          <Label>Additional Notes (Optional)</Label>
          <Textarea
            placeholder="Any specific preferences, things they already have, or other details that might help..."
            value={formData.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            rows={3}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-4">
          <Button 
            onClick={handleSubmit}
            disabled={!isValid}
            size="lg"
            className="px-8"
          >
            <Gift className="h-4 w-4 mr-2" />
            {initialRecipient ? 'Update Recipient' : 'Find Perfect Gifts'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};