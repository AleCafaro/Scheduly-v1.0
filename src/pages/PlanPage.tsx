import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Sparkles, ChevronDown, ChevronUp, MapPin, Clock, DollarSign, Star, ExternalLink, Trash2, Bookmark } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';
import { generateTripWithGemini } from '../engine/GeminiService';
import { parseUserIntent, generateLocalTrip } from '../engine/TravelAI';
import { db, doc, setDoc, collection, addDoc, serverTimestamp } from '../firebase';

export const PlanPage: React.FC = () => {
  const { state, dispatch } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [state.chatMessages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      text: input,
      timestamp: Date.now(),
    };

    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
    setInput('');
    setLoading(true);

    // AI Logic
    const { city, days, budget } = parseUserIntent(input);
    
    let responseText = "";
    let tripData = null;

    try {
      const result = await generateTripWithGemini(input);
      responseText = result.response;
      tripData = result.tripData;
    } catch (err) {
      console.error("AI Generation Error:", err);
      responseText = "I encountered an error while thinking. Let me try my local backup...";
    }

    // Fallback to local engine if Gemini fails or no trip data returned
    if (!tripData && city) {
      tripData = generateLocalTrip(city, days, budget);
      if (!responseText || responseText.toLowerCase().includes("error") || responseText.toLowerCase().includes("trouble")) {
        responseText = `I've planned a ${days}-day trip to ${city.name} for you! Using my local knowledge base.`;
      }
    } else if (!tripData && !responseText) {
      responseText = "I'm not sure where you want to go. Could you specify a city like New York or Paris?";
    }

    const aiMessage = {
      id: (Date.now() + 1).toString(),
      role: 'ai' as const,
      text: responseText,
      timestamp: Date.now(),
      source: tripData ? 'gemini' : 'local' as any
    };

    dispatch({ type: 'ADD_MESSAGE', payload: aiMessage });
    if (tripData) {
      dispatch({ type: 'SET_TRIP', payload: tripData });
    }
    setLoading(false);
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear the chat?")) {
      dispatch({ type: 'CLEAR_CHAT' });
    }
  };

  const handleSaveTrip = async () => {
    if (!state.tripData || !state.uid) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'trips'), {
        ...state.tripData,
        uid: state.uid,
        createdAt: serverTimestamp(),
        status: 'planned'
      });
      alert("Trip saved to your agenda!");
    } catch (error) {
      console.error("Error saving trip:", error);
      alert("Failed to save trip.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen flex flex-col bg-bg-primary overflow-hidden">
      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 pb-32"
      >
        {state.chatMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
            <Sparkles size={48} className="text-ios-blue" />
            <h2 className="text-xl font-semibold">Where to next?</h2>
            <p className="max-w-xs">Try: "Plan a 3 day trip to New York with $800 budget"</p>
          </div>
        )}

        {state.chatMessages.map((msg) => (
          <div 
            key={msg.id}
            className={cn(
              "flex flex-col max-w-[85%]",
              msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
            )}
          >
            <div className={cn(
              "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
              msg.role === 'user' 
                ? "bg-ios-blue text-white rounded-tr-none" 
                : "bg-white text-text-primary rounded-tl-none"
            )}>
              <ReactMarkdown>{msg.text}</ReactMarkdown>
            </div>
            <span className="text-[10px] text-text-secondary mt-1 px-1">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-1 p-4 bg-white rounded-2xl rounded-tl-none w-16 shadow-sm">
            <div className="w-1.5 h-1.5 bg-ios-blue rounded-full animate-bounce" />
            <div className="w-1.5 h-1.5 bg-ios-blue rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="w-1.5 h-1.5 bg-ios-blue rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        )}

        {/* Itinerary Display */}
        {state.tripData && (
          <div className="space-y-6 mt-8 animate-fade-in">
            <div className="ios-card p-6 border-l-4 border-ios-blue relative">
              <button 
                onClick={handleSaveTrip}
                disabled={saving}
                className="absolute top-4 right-4 p-2 bg-ios-blue/10 text-ios-blue rounded-xl hover:bg-ios-blue/20 transition-all disabled:opacity-50"
                title="Save Trip"
              >
                {saving ? <div className="w-5 h-5 border-2 border-ios-blue/30 border-t-ios-blue rounded-full animate-spin" /> : <Bookmark size={20} />}
              </button>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <span>{state.tripData.city.emoji}</span>
                  {state.tripData.city.name}
                </h2>
                <div className="bg-ios-blue/10 text-ios-blue px-3 py-1 rounded-full text-xs font-bold">
                  {state.tripData.days} DAYS
                </div>
              </div>
              <div className="flex gap-4 text-sm text-text-secondary">
                <div className="flex items-center gap-1">
                  <DollarSign size={14} />
                  <span>Est. ${state.tripData.totalCost}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  <span>{state.tripData.city.country}</span>
                </div>
              </div>
            </div>

            {state.tripData.itinerary.map((day) => (
              <DayCard key={day.day} day={day} />
            ))}
          </div>
        )}
      </div>

      {/* Input Area */}
      <div 
        className="fixed bottom-0 left-20 right-0 p-4 glass z-40"
      >
        <div className="max-w-3xl mx-auto flex gap-2 items-center">
          <button
            onClick={handleClear}
            className="w-12 h-14 bg-gray-100/50 text-text-secondary rounded-2xl flex items-center justify-center hover:bg-ios-red/10 hover:text-ios-red transition-all"
            title="Clear Chat"
          >
            <Trash2 size={20} />
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Where are you going?"
              className="w-full h-14 pl-6 pr-14 rounded-2xl bg-gray-100/50 border-none focus:ring-2 focus:ring-ios-blue outline-none transition-all"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="absolute right-2 top-2 w-10 h-10 bg-ios-blue text-white rounded-xl flex items-center justify-center disabled:opacity-50 transition-all active:scale-90"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DayCard: React.FC<{ day: any }> = ({ day }) => {
  const [expanded, setExpanded] = useState(day.day === 1);

  if (!day || !day.slots) return null;

  return (
    <div className="ios-card overflow-hidden">
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-black/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-ios-blue text-white rounded-lg flex items-center justify-center font-bold text-sm">
            {day.day}
          </div>
          <div className="text-left">
            <h3 className="font-bold">Day {day.day}</h3>
            <p className="text-xs text-text-secondary">{day.theme}</p>
          </div>
        </div>
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {expanded && (
        <div className="p-4 pt-0 space-y-4 animate-fade-in">
          {Object.entries(day.slots).map(([time, activity]: [string, any]) => {
            if (!activity) return null;
            return (
              <div key={time} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-px h-full bg-gray-200" />
                <div className="w-2 h-2 rounded-full bg-ios-blue -mt-full" />
              </div>
              <div className="flex-1 bg-gray-50 rounded-xl p-4 flex items-start gap-4">
                <div className="text-3xl">{activity.image}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm">{activity.name}</h4>
                    <span className="text-[10px] font-bold text-ios-blue uppercase">{time}</span>
                  </div>
                  <p className="text-xs text-text-secondary mb-2 line-clamp-2">{activity.description}</p>
                  <div className="flex items-center gap-3 text-[10px] font-medium text-text-secondary">
                    <div className="flex items-center gap-1">
                      <Clock size={10} />
                      <span>{activity.duration}h</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign size={10} />
                      <span>{activity.price === 0 ? 'Free' : `$${activity.price}`}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={10} className="text-ios-orange fill-ios-orange" />
                      <span>{activity.rating}</span>
                    </div>
                  </div>
                </div>
                <a 
                  href={activity.bookingUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 text-ios-blue hover:bg-ios-blue/10 rounded-lg transition-colors"
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    )}
    </div>
  );
};
