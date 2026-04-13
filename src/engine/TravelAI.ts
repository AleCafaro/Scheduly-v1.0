import { findCity } from './cities';
import { TripData, DayPlan, Activity } from '../types';

export function parseUserIntent(text: string) {
  const city = findCity(text);
  
  // Extract days
  let days = 3;
  const dayMatch = text.match(/(\d+)\s*days?/i);
  if (dayMatch) days = parseInt(dayMatch[1]);
  
  // Extract budget
  let budget = days * 150;
  const budgetMatch = text.match(/\$(\d+)/);
  if (budgetMatch) budget = parseInt(budgetMatch[1]);
  
  return { city, days, budget };
}

export function generateLocalTrip(city: any, days: number, budget: number): TripData {
  const itinerary: DayPlan[] = [];
  let totalCost = 0;
  
  const activities = [...city.activities];
  
  for (let i = 1; i <= days; i++) {
    // Simple logic to pick 3 activities per day
    const morning = activities[Math.floor(Math.random() * activities.length)];
    const afternoon = activities[Math.floor(Math.random() * activities.length)];
    const evening = activities[Math.floor(Math.random() * activities.length)];
    
    const dayCost = morning.price + afternoon.price + evening.price;
    totalCost += dayCost;
    
    itinerary.push({
      day: i,
      theme: i === 1 ? "Exploration" : "Culture",
      totalCost: dayCost,
      budgetLevel: dayCost > 200 ? 'high' : dayCost > 100 ? 'medium' : 'low',
      slots: {
        morning: { ...morning, startTime: "09:00", endTime: "11:00" },
        afternoon: { ...afternoon, startTime: "13:00", endTime: "16:00" },
        evening: { ...evening, startTime: "19:00", endTime: "21:00" }
      }
    });
  }
  
  return {
    city: {
      name: city.name,
      country: city.country,
      emoji: city.emoji,
      coordinates: city.coordinates
    },
    days,
    totalBudget: budget,
    totalCost,
    itinerary
  };
}
