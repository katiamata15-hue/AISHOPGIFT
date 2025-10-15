export interface GiftRecipient {
  id: string;
  name: string;
  relationship: string;
  age?: number;
  gender?: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
  interests: string[];
  hobbies: string[];
  personality: string[];
  style: string[];
  budget: {
    min: number;
    max: number;
  };
  occasion?: string;
  notes?: string;
  profilePicture?: string; // URL to profile picture
  profilePictureSource?: 'social-media' | 'ai-generated' | 'uploaded'; // Source of the picture
  createdAt: Date;
}

export interface GiftSearchContext {
  recipient?: GiftRecipient;
  occasion?: string;
  urgency?: 'no-rush' | 'this-week' | 'urgent';
}