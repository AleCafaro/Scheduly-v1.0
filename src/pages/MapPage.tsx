import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cn } from '../lib/utils';
import { MapPin, Navigation, Info } from 'lucide-react';

// Fix Leaflet icon issue
// @ts-ignore
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

// @ts-ignore
L.Marker.prototype.options.icon = DefaultIcon;

export const MapPage: React.FC = () => {
  const { state } = useApp();
  const [selectedDay, setSelectedDay] = useState(1);

  if (!state.tripData || !state.tripData.itinerary || state.tripData.itinerary.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4 opacity-50">
        <MapPin size={64} className="text-ios-blue" />
        <h2 className="text-2xl font-bold">No Trip Planned Yet</h2>
        <p className="max-w-xs">Go to the Plan tab to start your next adventure.</p>
      </div>
    );
  }

  const currentDayPlan = state.tripData.itinerary.find(d => d.day === selectedDay);
  const activityEntries = currentDayPlan && currentDayPlan.slots ? Object.entries(currentDayPlan.slots) : [];
  
  const activities = activityEntries
    .map(([time, activity]: [string, any]) => ({ ...activity, time }))
    .filter(a => a && a.coordinates && Array.isArray(a.coordinates) && a.coordinates.length === 2);

  const polylinePositions = activities.map(a => a.coordinates as [number, number]);
  
  const mapCenter = (state.tripData.city?.coordinates && Array.isArray(state.tripData.city.coordinates) && state.tripData.city.coordinates.length === 2)
    ? state.tripData.city.coordinates
    : (activities.length > 0 ? activities[0].coordinates : [0, 0]);

  return (
    <div className="h-screen flex flex-col relative">
      <div className="flex-1 z-0">
        <MapContainer 
          {...{
            center: mapCenter,
            zoom: 13,
            className: "h-full w-full",
            zoomControl: false
          } as any}
        >
          <TileLayer
            {...{
              url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            } as any}
          />
          
          {activities.map((activity) => (
            <Marker 
              key={`${selectedDay}-${activity.time}-${activity.id}`} 
              {...{
                position: activity.coordinates,
                icon: L.divIcon({
                  className: 'custom-div-icon',
                  html: `<div class="ios-marker"><span>${activity.image || activity.imageEmoji || '📍'}</span></div>`,
                  iconSize: [36, 36],
                  iconAnchor: [18, 36]
                })
              } as any}
            >
              <Popup {...{ className: "ios-popup" } as any}>
                <div className="p-2 min-w-[150px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{activity.image || activity.imageEmoji || '📍'}</span>
                    <h4 className="font-bold text-sm leading-tight">{activity.name}</h4>
                  </div>
                  <p className="text-[10px] text-text-secondary mb-2">{activity.description}</p>
                  <div className="flex items-center justify-between text-[10px] font-bold text-ios-blue">
                    <span>{activity.category}</span>
                    <span>${activity.price}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {polylinePositions.length > 1 && (
            <Polyline 
              {...{
                positions: polylinePositions,
                color: "#007AFF",
                weight: 3,
                dashArray: "8, 12",
                opacity: 0.6
              } as any}
            />
          )}
        </MapContainer>
      </div>

      {/* Day Selector Overlay */}
      <div className="absolute top-4 left-4 right-4 flex gap-2 overflow-x-auto pb-2 z-10 no-scrollbar">
        {state.tripData.itinerary.map((day) => (
          <button
            key={day.day}
            onClick={() => setSelectedDay(day.day)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all shadow-lg",
              selectedDay === day.day 
                ? "bg-ios-blue text-white" 
                : "bg-white/80 backdrop-blur-md text-text-primary"
            )}
          >
            Day {day.day}
          </button>
        ))}
      </div>

      {/* Bottom Sheet Info */}
      <div className="absolute bottom-4 left-4 right-4 glass rounded-3xl p-4 z-10 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg">{state.tripData.city.name}</h3>
            <p className="text-xs text-text-secondary">{activityEntries.length} places to visit today</p>
          </div>
          <div className="w-10 h-10 bg-ios-blue/10 text-ios-blue rounded-full flex items-center justify-center">
            <Navigation size={20} />
          </div>
        </div>
        
        <div className="space-y-3">
          {activityEntries.map(([slot, activity], idx) => (
            <div key={`${selectedDay}-${slot}-${activity.id}`} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-text-secondary">
                {idx + 1}
              </div>
              <span className="text-sm font-medium flex-1 truncate">{activity.name}</span>
              <span className="text-xs text-text-secondary">{activity.price === 0 ? 'Free' : `$${activity.price}`}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
