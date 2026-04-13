import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plane, 
  Calendar, 
  Map as MapIcon, 
  Users, 
  User, 
  Moon, 
  Sun,
  LogOut
} from 'lucide-react';
import { cn } from '../lib/utils';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, dispatch } = useApp();

  const tabs = [
    { id: 'plan', label: 'Plan', icon: Plane },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'map', label: 'Map', icon: MapIcon },
    { id: 'social', label: 'Social', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col pl-20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 glass flex items-center justify-between px-6 z-50">
        <button 
          onClick={() => dispatch({ type: 'SET_THEME', payload: state.theme === 'light' ? 'dark' : 'light' })}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          {state.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Plane className="text-ios-blue rotate-45" size={24} />
          <span>Scheduly</span>
        </div>

        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
          {state.profile.avatar.startsWith('http') ? (
            <img src={state.profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl">{state.profile.avatar}</span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-16 animate-fade-in">
        {children}
      </main>

      {/* Sidebar (Always Visible) */}
      <nav className="fixed left-0 top-0 bottom-0 w-20 glass flex-col items-center py-8 gap-8 z-50 flex">
        <div className="mb-4">
          <Plane className="text-ios-blue rotate-45" size={32} />
        </div>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => dispatch({ type: 'SET_PAGE', payload: tab.id })}
            className={cn(
              "p-3 rounded-2xl transition-all",
              state.currentPage === tab.id 
                ? "bg-ios-blue text-white shadow-lg shadow-ios-blue/30" 
                : "text-text-secondary hover:bg-black/5 dark:hover:bg-white/10"
            )}
          >
            <tab.icon size={24} />
          </button>
        ))}
        <div className="mt-auto">
          <button 
            onClick={() => dispatch({ type: 'LOGOUT' })}
            className="p-3 text-text-secondary hover:text-ios-red transition-colors"
          >
            <LogOut size={24} />
          </button>
        </div>
      </nav>
    </div>
  );
};
