import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Star, Search, Bell } from 'lucide-react';
import { cn } from '../lib/utils';

export const SocialPage: React.FC = () => {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<'feed' | 'trending'>('feed');

  const posts = [
    {
      id: '1',
      user: { name: 'Sarah Miller', avatar: '👩‍🎨', handle: '@sarah_travels' },
      location: 'The Met, New York',
      image: 'https://picsum.photos/seed/met/800/800',
      caption: 'Finally made it to the Met! The Egyptian wing is absolutely breathtaking. A must-see in NYC. 🏛️✨',
      likes: 1240,
      comments: 42,
      rating: 5,
      time: '2h ago'
    },
    {
      id: '2',
      user: { name: 'Alex Chen', avatar: '👨‍💻', handle: '@alex_explorer' },
      location: 'Eiffel Tower, Paris',
      image: 'https://picsum.photos/seed/paris/800/800',
      caption: 'Sunset at the Eiffel Tower. No words needed. 🗼🍷 #Paris #Travel',
      likes: 856,
      comments: 18,
      rating: 4,
      time: '5h ago'
    }
  ];

  return (
    <div className="h-full bg-bg-primary overflow-y-auto pb-20 md:pb-0">
      {/* Social Header */}
      <div className="sticky top-16 glass z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('feed')}
            className={cn(
              "text-lg font-bold transition-all",
              activeTab === 'feed' ? "text-ios-blue scale-110" : "text-text-secondary"
            )}
          >
            Feed
          </button>
          <button 
            onClick={() => setActiveTab('trending')}
            className={cn(
              "text-lg font-bold transition-all",
              activeTab === 'trending' ? "text-ios-blue scale-110" : "text-text-secondary"
            )}
          >
            Trending
          </button>
        </div>
        <div className="flex gap-4">
          <Search size={22} className="text-text-secondary" />
          <Bell size={22} className="text-text-secondary" />
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-8">
        {posts.map((post) => (
          <div key={post.id} className="ios-card animate-fade-in">
            {/* Post Header */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">
                  {post.user.avatar}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{post.user.name}</h4>
                  <p className="text-[10px] text-text-secondary">{post.location} • {post.time}</p>
                </div>
              </div>
              <button className="text-text-secondary">
                <MoreHorizontal size={20} />
              </button>
            </div>

            {/* Post Image */}
            <div className="aspect-square bg-gray-200 relative">
              <img 
                src={post.image} 
                alt="Post" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                <Star size={10} className="text-ios-orange fill-ios-orange" />
                {post.rating}.0
              </div>
            </div>

            {/* Post Actions */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-1 hover:text-ios-red transition-colors">
                    <Heart size={24} />
                    <span className="text-xs font-bold">{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-1 hover:text-ios-blue transition-colors">
                    <MessageCircle size={24} />
                    <span className="text-xs font-bold">{post.comments}</span>
                  </button>
                  <button className="hover:text-ios-green transition-colors">
                    <Share2 size={24} />
                  </button>
                </div>
                <button className="hover:text-ios-orange transition-colors">
                  <Bookmark size={24} />
                </button>
              </div>

              {/* Post Caption */}
              <div className="space-y-1">
                <p className="text-sm">
                  <span className="font-bold mr-2">{post.user.handle}</span>
                  {post.caption}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
