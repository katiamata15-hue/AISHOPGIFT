import { GiftRecipient } from '@/types/giftRecipient';
import { generatePersonalizedAvatar, generateRelationshipAvatar, generateAgeAppropriateAvatar } from '@/utils/avatarGenerator';

const RECIPIENTS_STORAGE_KEY = 'saved-recipients';

export const getSavedRecipients = (): GiftRecipient[] => {
  try {
    const stored = localStorage.getItem(RECIPIENTS_STORAGE_KEY);
    if (!stored) return [];
    
    const recipients = JSON.parse(stored);
    // Convert date strings back to Date objects and ensure all recipients have enhanced CSS avatars
    return recipients.map((recipient: any) => {
      const updatedRecipient = {
        ...recipient,
        createdAt: new Date(recipient.createdAt),
        // Generate personalized avatar based on recipient characteristics
        profilePicture: generateEnhancedAvatar(recipient),
        profilePictureSource: 'ai-generated' as const
      };
      
      return updatedRecipient;
    });
  } catch (error) {
    console.error('Error loading saved recipients:', error);
    return [];
  }
};

// Generate enhanced avatar based on all recipient characteristics
const generateEnhancedAvatar = (recipient: any): string => {
  // Use multiple factors to create a unique, personalized avatar
  if (recipient.personality && recipient.personality.length > 0 && recipient.interests && recipient.interests.length > 0) {
    return generatePersonalizedAvatar(recipient.name, recipient.personality, recipient.interests);
  } else if (recipient.relationship) {
    return generateRelationshipAvatar(recipient.name, recipient.relationship);
  } else if (recipient.age) {
    return generateAgeAppropriateAvatar(recipient.name, recipient.age);
  } else {
    // Fallback with unique ID
    return `css-avatar:${recipient.name}|${recipient.id}`;
  }
};

export const saveRecipient = (recipient: GiftRecipient): void => {
  try {
    // Generate enhanced avatar based on recipient characteristics
    recipient.profilePicture = generateEnhancedAvatar(recipient);
    recipient.profilePictureSource = 'ai-generated';
    
    const recipients = getSavedRecipients();
    const existingIndex = recipients.findIndex(r => r.id === recipient.id);
    
    if (existingIndex !== -1) {
      recipients[existingIndex] = recipient;
    } else {
      recipients.push(recipient);
    }
    
    localStorage.setItem(RECIPIENTS_STORAGE_KEY, JSON.stringify(recipients));
  } catch (error) {
    console.error('Error saving recipient:', error);
  }
};

export const deleteRecipient = (recipientId: string): void => {
  try {
    const recipients = getSavedRecipients();
    const filteredRecipients = recipients.filter(r => r.id !== recipientId);
    localStorage.setItem(RECIPIENTS_STORAGE_KEY, JSON.stringify(filteredRecipients));
  } catch (error) {
    console.error('Error deleting recipient:', error);
  }
};

export const getRecipientById = (id: string): GiftRecipient | null => {
  const recipients = getSavedRecipients();
  return recipients.find(r => r.id === id) || null;
};

// Utility function to regenerate all avatars with enhanced styling
export const regenerateAllAvatars = (): void => {
  try {
    const recipients = getSavedRecipients();
    const updatedRecipients = recipients.map(recipient => ({
      ...recipient,
      profilePicture: generateEnhancedAvatar({
        ...recipient,
        id: recipient.id + '-enhanced' // Add variation for regeneration
      }),
      profilePictureSource: 'ai-generated' as const
    }));
    
    localStorage.setItem(RECIPIENTS_STORAGE_KEY, JSON.stringify(updatedRecipients));
  } catch (error) {
    console.error('Error regenerating avatars:', error);
  }
};