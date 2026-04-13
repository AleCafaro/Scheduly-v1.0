export interface Activity {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  coordinates: [number, number];
  provider: string;
  bookingUrl: string;
  description: string;
  rating: number;
  image: string; // emoji
  tags: string[];
  startTime?: string;
  endTime?: string;
}

export interface DayPlan {
  day: number;
  theme: string;
  totalCost: number;
  budgetLevel: 'low' | 'medium' | 'high';
  slots: {
    morning: Activity;
    afternoon: Activity;
    evening: Activity;
  };
}

export interface TripData {
  city: {
    name: string;
    country: string;
    emoji: string;
    coordinates: [number, number];
  };
  days: number;
  totalBudget: number;
  totalCost: number;
  itinerary: DayPlan[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
  source?: 'gemini' | 'local';
}

export interface UserProfile {
  name: string;
  avatar: string;
  bio: string;
  placesVisited: number;
  countriesVisited: number;
  followers: number;
  following: number;
}

export interface AppState {
  currentPage: 'plan' | 'agenda' | 'map' | 'social' | 'profile';
  tripData: TripData | null;
  chatMessages: ChatMessage[];
  preferences: string[];
  savedTrips: any[];
  profile: UserProfile;
  isAuthenticated: boolean;
  uid: string | null;
  email: string | null;
  theme: 'light' | 'dark';
}
