// Generate colorful avatar placeholders using CSS-based avatars (no external dependencies)
export const generateColorfulAvatar = (name: string, id?: string): string => {
  // Return a data URL that indicates this should use CSS avatar
  return `css-avatar:${name}${id ? `|${id}` : ''}`;
};

// Generate avatar based on characteristics for AI generation
export const generateAIAvatar = (name: string, age?: number, gender?: string, interests: string[] = []): string => {
  // Enhanced seed for more variation based on characteristics
  const characteristicsSeed = `${name}-${age || 'unknown'}-${gender || 'unknown'}-${interests.slice(0, 3).join('-')}`;
  return `css-avatar:${name}|${characteristicsSeed}`;
};

// Generate avatar variations based on personality and interests
export const generatePersonalizedAvatar = (name: string, personality: string[], interests: string[]): string => {
  // Create a unique seed based on personality traits and interests
  const personalitySeed = personality.slice(0, 2).join('-');
  const interestsSeed = interests.slice(0, 2).join('-');
  const combinedSeed = `${name}-${personalitySeed}-${interestsSeed}`;
  return `css-avatar:${name}|${combinedSeed}`;
};

// Fallback colorful initials avatar
export const generateInitialsAvatar = (name: string): string => {
  return `css-avatar:${name}`;
};

// Social media profile pictures
export const getSocialMediaAvatar = (name: string, platform: string): string => {
  return `css-avatar:${name}|${platform}`;
};

// Generate multiple avatar options for variety
export const generateAvatarVariations = (name: string, count: number = 8): string[] => {
  const variations = [
    'professional', 'creative', 'friendly', 'modern', 
    'elegant', 'vibrant', 'sophisticated', 'artistic'
  ];
  
  return Array.from({ length: Math.min(count, variations.length) }, (_, index) => {
    return `css-avatar:${name}|${variations[index]}`;
  });
};

// Generate avatar based on relationship type
export const generateRelationshipAvatar = (name: string, relationship: string): string => {
  const relationshipStyles = {
    'Mom': 'warm-maternal',
    'Dad': 'strong-paternal', 
    'Sister': 'friendly-sibling',
    'Brother': 'casual-sibling',
    'Friend': 'social-friendly',
    'Colleague': 'professional-business',
    'Boss': 'authoritative-professional',
    'Spouse/Partner': 'loving-intimate',
    'Child': 'youthful-bright',
    'Grandparent': 'wise-gentle'
  };
  
  const style = relationshipStyles[relationship as keyof typeof relationshipStyles] || 'general';
  return `css-avatar:${name}|${style}`;
};

// Generate avatar based on age group
export const generateAgeAppropriateAvatar = (name: string, age?: number): string => {
  if (!age) return generateColorfulAvatar(name);
  
  let ageGroup = 'adult';
  if (age < 18) ageGroup = 'young';
  else if (age < 30) ageGroup = 'millennial';
  else if (age < 50) ageGroup = 'mature';
  else ageGroup = 'senior';
  
  return `css-avatar:${name}|${ageGroup}`;
};

// Helper function to check if URL is a CSS avatar
export const isCSSAvatar = (url: string): boolean => {
  return url.startsWith('css-avatar:');
};

// Helper function to parse CSS avatar data
export const parseCSSAvatar = (url: string): { name: string; id?: string } => {
  const data = url.replace('css-avatar:', '');
  const [name, id] = data.split('|');
  return { name, id };
};

// Generate avatar with specific style preferences
export const generateStyledAvatar = (name: string, stylePreferences: string[]): string => {
  const styleMap = {
    'Modern': 'sleek-modern',
    'Classic': 'timeless-classic',
    'Bohemian': 'artistic-boho',
    'Minimalist': 'clean-minimal',
    'Vintage': 'retro-vintage',
    'Elegant': 'sophisticated-elegant',
    'Bold': 'vibrant-bold',
    'Colorful': 'rainbow-bright'
  };
  
  const primaryStyle = stylePreferences[0];
  const mappedStyle = styleMap[primaryStyle as keyof typeof styleMap] || 'default';
  
  return `css-avatar:${name}|${mappedStyle}`;
};