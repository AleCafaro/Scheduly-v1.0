import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Grid, Award, MapPin, Globe, Users, Edit3, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';

export const ProfilePage: React.FC = () => {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState<'posts' | 'badges'>('posts');

  const stats = [
    { label: 'Places', value: state.profile.placesVisited, icon: MapPin },
    { label: 'Countries', value: state.profile.countriesVisited, icon: Globe },
    { label: 'Followers', value: state.profile.followers, icon: Users },
  ];

  const badges = [
    { id: '1', name: 'Budget Master', icon: '🪙', description: 'Planned 5 trips under budget', unlocked: true },
    { id: '2', name: 'World Explorer', icon: '🌍', description: 'Visited 3 different continents', unlocked: true },
    { id: '3', name: 'Culture Vulture', icon: '🏛️', description: 'Visited 10+ museums', unlocked: false },
  ];

  return (
    <div className="h-full bg-bg-primary overflow-y-auto pb-20 md:pb-0">
      {/* Profile Header */}
      <div className="bg-white px-6 pt-8 pb-6 rounded-b-[40px] shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-3xl bg-ios-blue flex items-center justify-center text-5xl shadow-xl shadow-ios-blue/20 overflow-hidden border-4 border-white">
              {state.profile.avatar.startsWith('http') ? (
                <img src={state.profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span>{state.profile.avatar}</span>
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-ios-blue">
              <Edit3 size={16} />
            </button>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 glass rounded-full flex items-center justify-center text-text-secondary">
              <Settings size={20} />
            </button>
            <button 
              onClick={() => dispatch({ type: 'LOGOUT' })}
              className="w-10 h-10 glass rounded-full flex items-center justify-center text-ios-red"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">{state.profile.name}</h2>
          <p className="text-text-secondary text-sm">@traveler_john</p>
          <p className="mt-2 text-sm leading-relaxed">{state.profile.bio}</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-gray-50 rounded-2xl p-3 text-center">
              <div className="text-lg font-bold">{stat.value}</div>
              <div className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="p-6">
        <div className="flex bg-gray-100 p-1 rounded-2xl mb-6">
          <button
            onClick={() => setActiveTab('posts')}
            className={cn(
              "flex-1 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all",
              activeTab === 'posts' ? "bg-white shadow-sm text-ios-blue" : "text-text-secondary"
            )}
          >
            <Grid size={18} />
            Posts
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={cn(
              "flex-1 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all",
              activeTab === 'badges' ? "bg-white shadow-sm text-ios-blue" : "text-text-secondary"
            )}
          >
            <Award size={18} />
            Badges
          </button>
        </div>

        {activeTab === 'posts' ? (
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded-xl overflow-hidden animate-fade-in">
                <img 
                  src={`https://picsum.photos/seed/travel${i}/400/400`} 
                  alt="Post" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {badges.map((badge) => (
              <div 
                key={badge.id} 
                className={cn(
                  "ios-card p-4 flex items-center gap-4 transition-opacity",
                  !badge.unlocked && "opacity-50 grayscale"
                )}
              >
                <div className="text-4xl">{badge.icon}</div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm">{badge.name}</h4>
                  <p className="text-xs text-text-secondary">{badge.description}</p>
                </div>
                {!badge.unlocked && (
                  <div className="text-[10px] font-bold text-ios-orange uppercase">Locked</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
