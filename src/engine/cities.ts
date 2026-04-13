import { Activity } from '../types';

export const CITIES: Record<string, { 
  name: string, 
  country: string, 
  emoji: string, 
  coordinates: [number, number],
  activities: Activity[] 
}> = {
  "new-york-city": {
    name: "New York City",
    country: "USA",
    emoji: "🗽",
    coordinates: [40.7128, -74.0060],
    activities: [
      {
        id: "met-museum",
        name: "The Metropolitan Museum of Art",
        category: "Museum",
        price: 30,
        duration: 3,
        coordinates: [40.7794, -73.9632],
        provider: "The Met",
        bookingUrl: "https://www.metmuseum.org/",
        description: "One of the world's largest and finest art museums.",
        rating: 4.8,
        image: "🎨",
        tags: ["art", "culture", "history"]
      },
      {
        id: "central-park",
        name: "Central Park Stroll",
        category: "Outdoor",
        price: 0,
        duration: 2,
        coordinates: [40.7851, -73.9683],
        provider: "NYC Parks",
        bookingUrl: "https://www.centralparknyc.org/",
        description: "An iconic urban park in the heart of Manhattan.",
        rating: 4.9,
        image: "🌳",
        tags: ["nature", "relax", "free"]
      },
      {
        id: "top-of-the-rock",
        name: "Top of the Rock",
        category: "Landmark",
        price: 40,
        duration: 1.5,
        coordinates: [40.7587, -73.9787],
        provider: "Rockefeller Center",
        bookingUrl: "https://www.rockefellercenter.com/",
        description: "Panoramic views of the NYC skyline.",
        rating: 4.7,
        image: "🏙️",
        tags: ["views", "iconic"]
      },
      {
        id: "broadway-show",
        name: "Broadway Musical",
        category: "Show",
        price: 150,
        duration: 3,
        coordinates: [40.7590, -73.9845],
        provider: "Broadway.com",
        bookingUrl: "https://www.broadway.com/",
        description: "World-class theatrical performances.",
        rating: 4.9,
        image: "🎭",
        tags: ["entertainment", "culture"]
      }
      // ... more activities would go here in a real app
    ]
  },
  "paris": {
    name: "Paris",
    country: "France",
    emoji: "🗼",
    coordinates: [48.8566, 2.3522],
    activities: [
      {
        id: "louvre",
        name: "Louvre Museum",
        category: "Museum",
        price: 17,
        duration: 4,
        coordinates: [48.8606, 2.3376],
        provider: "Louvre",
        bookingUrl: "https://www.louvre.fr/en",
        description: "The world's largest art museum and a historic monument.",
        rating: 4.8,
        image: "🖼️",
        tags: ["art", "history"]
      },
      {
        id: "eiffel-tower",
        name: "Eiffel Tower",
        category: "Landmark",
        price: 26,
        duration: 2,
        coordinates: [48.8584, 2.2945],
        provider: "Eiffel Tower",
        bookingUrl: "https://www.toureiffel.paris/en",
        description: "The iconic symbol of Paris and France.",
        rating: 4.7,
        image: "🗼",
        tags: ["views", "iconic"]
      }
    ]
  }
};

export function findCity(query: string) {
  const q = query.toLowerCase();
  if (q.includes("new york") || q.includes("nyc")) return CITIES["new-york-city"];
  if (q.includes("paris")) return CITIES["paris"];
  if (q.includes("london")) return CITIES["london"];
  if (q.includes("tokyo")) return CITIES["tokyo"];
  if (q.includes("barcelona") || q.includes("bcn")) return CITIES["barcelona"];
  return null;
}
