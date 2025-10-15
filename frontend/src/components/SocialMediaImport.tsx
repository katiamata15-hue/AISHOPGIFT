import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Facebook, 
  Instagram, 
  Linkedin, 
  User, 
  Search, 
  Download, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { GiftRecipient } from '@/types/giftRecipient';
import { CSSAvatar } from './CSSAvatar';
import { saveRecipient } from '@/utils/recipientStorage';
import { generateColorfulAvatar } from '@/utils/avatarGenerator';
import { showSuccess, showError } from '@/utils/toast';

interface SocialMediaImportProps {
  onImportComplete: (recipientData: Partial<GiftRecipient>) => void;
  onSkip: () => void;
}

interface MockProfile {
  platform: 'facebook' | 'instagram' | 'linkedin';
  name: string;
  age?: number;
  location?: string;
  interests: string[];
  relationship?: string;
  profilePicture: string; // Mock profile picture URL
  bio?: string;
  recentPosts?: string[];
  mutualFriends?: number;
  followers?: number;
}

const mockProfiles: { [key: string]: MockProfile[] } = {
  'sarah johnson': [
    {
      platform: 'facebook',
      name: 'Sarah Johnson',
      age: 28,
      location: 'San Francisco, CA',
      interests: ['Photography', 'Travel', 'Cooking', 'Yoga', 'Books', 'Wine Tasting', 'Hiking'],
      relationship: 'Friend',
      profilePicture: 'css-avatar:Sarah Johnson|facebook',
      bio: 'Travel enthusiast and food lover. Always looking for the next adventure! 📸✈️🍷',
      recentPosts: [
        'Just got back from an amazing trip to Japan! The cherry blossoms were incredible 🌸',
        'Trying out a new yoga studio today - loving the hot yoga classes!',
        'Made the best homemade pasta dish last night with fresh herbs from my garden',
        'Wine tasting in Napa this weekend with the girls! 🍷',
        'Finished reading "Educated" - such a powerful memoir. Any book recommendations?'
      ],
      mutualFriends: 23,
      followers: 450
    },
    {
      platform: 'instagram',
      name: 'Sarah J.',
      age: 28,
      interests: ['Photography', 'Fashion', 'Travel', 'Coffee', 'Art', 'Interior Design', 'Sustainable Living'],
      profilePicture: 'css-avatar:Sarah Johnson|instagram',
      bio: '📸 Travel photographer | ☕ Coffee addict | 🎨 Art lover | 🌱 Sustainable living advocate',
      recentPosts: [
        'New camera gear arrived! Canon EOS R5 is a game changer for my travel photography',
        'Best coffee shop in the city - their oat milk lattes are perfection ☕',
        'Art gallery opening tonight featuring local sustainable artists 🎨',
        'Thrifted this amazing vintage jacket - sustainable fashion is the way to go!',
        'Home office makeover complete! Loving these plants and natural lighting 🌿'
      ],
      followers: 2800
    },
    {
      platform: 'linkedin',
      name: 'Sarah Johnson',
      age: 28,
      location: 'San Francisco, CA',
      interests: ['Marketing', 'Digital Strategy', 'Photography', 'Sustainability', 'Leadership'],
      relationship: 'Colleague',
      profilePicture: 'css-avatar:Sarah Johnson|linkedin',
      bio: 'Senior Marketing Manager at GreenTech Solutions. Passionate about sustainable business practices and visual storytelling.',
      recentPosts: [
        'Excited to share our latest sustainability campaign results - 40% increase in eco-conscious consumer engagement!',
        'Great leadership workshop today on building inclusive teams in tech',
        'Photography skills really help with creating compelling marketing visuals',
        'Attending the Digital Marketing Summit next week - looking forward to networking!'
      ],
      followers: 890
    }
  ],
  'michael chen': [
    {
      platform: 'facebook',
      name: 'Michael Chen',
      age: 32,
      location: 'New York, NY',
      interests: ['Gaming', 'Technology', 'Sports', 'Movies', 'Board Games', 'Craft Beer', 'Basketball'],
      relationship: 'Friend',
      profilePicture: 'css-avatar:Michael Chen|facebook',
      bio: 'Software engineer by day, gamer by night. Always up for a good movie or trying new craft beers! 🎮🍺',
      recentPosts: [
        'New gaming setup is incredible! RTX 4080 is handling everything I throw at it 🎮',
        'Knicks game tonight - hoping they can pull off a win! 🏀',
        'Movie night with friends - finally watched Dune Part 2, absolutely amazing!',
        'Found this amazing craft brewery in Brooklyn - their IPA is fantastic 🍺',
        'Board game night was epic! Settlers of Catan got pretty competitive 😄'
      ],
      mutualFriends: 45,
      followers: 320
    },
    {
      platform: 'instagram',
      name: 'Mike Chen',
      age: 32,
      interests: ['Gaming', 'Technology', 'Food', 'Fitness', 'Urban Photography', 'Sneakers'],
      profilePicture: 'css-avatar:Michael Chen|instagram',
      bio: '🎮 Gaming enthusiast | 💻 Tech lover | 🏃‍♂️ Weekend warrior | 📱 NYC life',
      recentPosts: [
        'New mechanical keyboard arrived - the RGB lighting is insane! ⌨️',
        'Morning run through Central Park - best way to start the day 🏃‍♂️',
        'This ramen place in Chinatown is absolutely incredible 🍜',
        'Latest sneaker pickup - Jordan 4s never go out of style 👟',
        'Sunset from my apartment rooftop - NYC has its moments 🌅'
      ],
      followers: 1200
    },
    {
      platform: 'linkedin',
      name: 'Michael Chen',
      age: 32,
      location: 'New York, NY',
      interests: ['Technology', 'Software Engineering', 'AI/ML', 'Innovation', 'Team Leadership'],
      relationship: 'Colleague',
      profilePicture: 'css-avatar:Michael Chen|linkedin',
      bio: 'Senior Software Engineer at TechCorp. Passionate about AI/ML and building scalable systems. Always learning, always growing.',
      recentPosts: [
        'Excited about our new AI project at work - machine learning is revolutionizing how we approach data analysis',
        'Great team building session today - nothing beats collaborative problem solving',
        'Attending the NYC Tech Meetup tonight - looking forward to learning about the latest in cloud architecture',
        'Just completed AWS Solutions Architect certification - continuous learning is key in tech!',
        'Mentoring junior developers has been incredibly rewarding - love seeing fresh perspectives'
      ],
      followers: 650
    }
  ],
  'andre': [
    {
      platform: 'facebook',
      name: 'Andre Williams',
      age: 25,
      location: 'Los Angeles, CA',
      interests: ['Music', 'Fashion', 'Art', 'Basketball', 'Photography', 'Streetwear'],
      relationship: 'Friend',
      profilePicture: 'css-avatar:Andre Williams|facebook',
      bio: 'Music producer and creative. Always working on the next beat! 🎵🎨',
      recentPosts: [
        'Just dropped a new beat - check it out on SoundCloud!',
        'Lakers game was insane tonight! 🏀',
        'New streetwear drop from my favorite brand',
        'Art gallery opening in downtown LA this weekend',
        'Studio session all night - the creative flow is real'
      ],
      mutualFriends: 67,
      followers: 890
    }
  ]
};

export const SocialMediaImport = ({ onImportComplete, onSkip }: SocialMediaImportProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<MockProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<MockProfile | null>(null);
  const [connectedPlatforms, setConnectedPlatforms] = useState<string[]>([]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const searchKey = searchQuery.toLowerCase();
      let results: MockProfile[] = [];
      
      // Direct match
      if (mockProfiles[searchKey]) {
        results = mockProfiles[searchKey];
      } else {
        // Fuzzy matching for variations
        const keys = Object.keys(mockProfiles);
        const fuzzyMatches = keys.filter(key => {
          const keyWords = key.split(' ');
          const searchWords = searchKey.split(' ');
          return searchWords.some(searchWord => 
            keyWords.some(keyWord => 
              keyWord.includes(searchWord) || searchWord.includes(keyWord)
            )
          );
        });
        
        fuzzyMatches.forEach(key => {
          results = [...results, ...mockProfiles[key]];
        });
      }
      
      // Filter by connected platforms
      if (connectedPlatforms.length > 0) {
        results = results.filter(profile => connectedPlatforms.includes(profile.platform));
      }
      
      setSearchResults(results);
      setIsSearching(false);
      
      if (results.length === 0) {
        showError('No profiles found. Try a different name or connect more platforms.');
      } else {
        showSuccess(`Found ${results.length} profile${results.length > 1 ? 's' : ''} across social platforms!`);
      }
    }, 2000);
  };

  const handleConnectPlatform = (platform: string) => {
    // Simulate OAuth connection
    setTimeout(() => {
      setConnectedPlatforms(prev => [...prev, platform]);
      showSuccess(`Connected to ${platform}! You can now search for profiles.`);
    }, 1000);
  };

  const handleImportProfile = (profile: MockProfile) => {
    // Create a complete recipient object
    const recipientId = Date.now().toString();
    const recipient: GiftRecipient = {
      id: recipientId,
      name: profile.name,
      relationship: profile.relationship || 'Friend',
      age: profile.age,
      interests: profile.interests,
      hobbies: [],
      personality: [],
      style: [],
      budget: profile.relationship === 'Colleague' 
        ? { min: 25, max: 75 }
        : profile.relationship === 'Family'
        ? { min: 50, max: 200 }
        : profile.relationship === 'Friend'
        ? { min: 30, max: 150 }
        : { min: 25, max: 100 },
      occasion: '',
      notes: profile.bio || '',
      profilePicture: generateColorfulAvatar(profile.name, recipientId),
      profilePictureSource: 'social-media',
      createdAt: new Date()
    };

    // Save the recipient immediately
    saveRecipient(recipient);
    
    // Also pass to the form for immediate use
    const recipientData: Partial<GiftRecipient> = {
      name: profile.name,
      age: profile.age,
      interests: profile.interests,
      relationship: profile.relationship || 'Friend',
      notes: profile.bio || '',
      profilePicture: generateColorfulAvatar(profile.name, recipientId),
      profilePictureSource: 'social-media',
      budget: recipient.budget
    };
    
    onImportComplete(recipientData);
    showSuccess(`${profile.name} has been imported and saved to your recipients!`);
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'facebook': return <Facebook className="h-4 w-4" />;
      case 'instagram': return <Instagram className="h-4 w-4" />;
      case 'linkedin': return <Linkedin className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'facebook': return 'bg-blue-600 hover:bg-blue-700';
      case 'instagram': return 'bg-pink-600 hover:bg-pink-700';
      case 'linkedin': return 'bg-blue-800 hover:bg-blue-900';
      default: return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Import from Social Media
          </CardTitle>
          <p className="text-muted-foreground">
            Connect your social media accounts to automatically import recipient information, interests, and profile pictures.
          </p>
        </CardHeader>
      </Card>

      {/* Demo Notice */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Demo Feature:</strong> This is a mockup showing how social media import would work. 
          Real implementation requires backend infrastructure and API integrations.
          <br />
          <strong>Try searching for:</strong> "Sarah Johnson", "Michael Chen", or "Andre"
        </AlertDescription>
      </Alert>

      {/* Platform Connections */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Connect Social Platforms</CardTitle>
          <p className="text-sm text-muted-foreground">
            Connect your accounts to search for recipients across platforms
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { platform: 'facebook', name: 'Facebook', description: 'Friends and family profiles' },
              { platform: 'instagram', name: 'Instagram', description: 'Visual interests and lifestyle' },
              { platform: 'linkedin', name: 'LinkedIn', description: 'Professional connections' }
            ].map(({ platform, name, description }) => (
              <Card key={platform} className="border-2">
                <CardContent className="p-4 text-center">
                  <div className="mb-3 flex justify-center">
                    {getPlatformIcon(platform)}
                  </div>
                  <h3 className="font-semibold mb-1">{name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{description}</p>
                  
                  {connectedPlatforms.includes(platform) ? (
                    <div className="flex items-center justify-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Connected</span>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      className={`w-full ${getPlatformColor(platform)}`}
                      onClick={() => handleConnectPlatform(platform)}
                    >
                      <ExternalLink className="h-3 w-3 mr-2" />
                      Connect
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search for Recipient</CardTitle>
          <p className="text-sm text-muted-foreground">
            Search by name to find profiles across your connected platforms
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Enter recipient's name (try 'Sarah Johnson', 'Michael Chen', 'Andre')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} disabled={isSearching || !searchQuery.trim()}>
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search
            </Button>
          </div>

          {connectedPlatforms.length === 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Connect at least one social platform above to search for profiles.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Found Profiles ({searchResults.length})</CardTitle>
            <p className="text-sm text-muted-foreground">
              Select a profile to import and automatically save them to your recipients
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {searchResults.map((profile, index) => (
                <Card key={index} className="border-2 hover:border-primary/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <CSSAvatar
                            name={profile.name}
                            id={profile.platform}
                            size={64}
                            className="border-2 border-gray-200"
                          />
                          <div className={`absolute -bottom-1 -right-1 p-1 rounded-full text-white ${getPlatformColor(profile.platform)}`}>
                            {getPlatformIcon(profile.platform)}
                          </div>
                        </div>
                        <div>
                          <h3 className="font-semibold">{profile.name}</h3>
                          <p className="text-sm text-muted-foreground capitalize">{profile.platform}</p>
                          {profile.location && (
                            <p className="text-xs text-muted-foreground">{profile.location}</p>
                          )}
                          {profile.age && (
                            <p className="text-xs text-muted-foreground">Age {profile.age}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <Button
                          size="sm"
                          onClick={() => handleImportProfile(profile)}
                          className="bg-green-600 hover:bg-green-700 mb-2"
                        >
                          <Download className="h-3 w-3 mr-2" />
                          Import & Save
                        </Button>
                        <div className="text-xs text-muted-foreground">
                          {profile.mutualFriends && `${profile.mutualFriends} mutual friends`}
                          {profile.followers && `${profile.followers} followers`}
                        </div>
                      </div>
                    </div>

                    {profile.bio && (
                      <p className="text-sm text-muted-foreground mb-3">{profile.bio}</p>
                    )}

                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium">Interests ({profile.interests.length}):</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {profile.interests.map(interest => (
                            <Badge key={interest} variant="secondary" className="text-xs">
                              {interest}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {profile.recentPosts && (
                        <div>
                          <span className="text-sm font-medium">Recent Activity:</span>
                          <div className="mt-1 space-y-1 max-h-32 overflow-y-auto">
                            {profile.recentPosts.slice(0, 3).map((post, i) => (
                              <p key={i} className="text-xs text-muted-foreground italic bg-gray-50 p-2 rounded">
                                "{post}"
                              </p>
                            ))}
                            {profile.recentPosts.length > 3 && (
                              <p className="text-xs text-muted-foreground">
                                +{profile.recentPosts.length - 3} more posts
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skip Option */}
      <div className="text-center">
        <Button variant="outline" onClick={onSkip}>
          Skip Social Import - Enter Manually
        </Button>
      </div>
    </div>
  );
};