import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, MapPin, Trash2, ChevronRight, Plus, Loader2 } from 'lucide-react';
import { db, collection, query, where, onSnapshot, deleteDoc, doc, handleFirestoreError, OperationType } from '../firebase';

export const AgendaPage: React.FC = () => {
  const { state, dispatch } = useApp();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!state.uid) return;

    const q = query(collection(db, 'trips'), where('uid', '==', state.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tripsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTrips(tripsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'trips');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [state.uid]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this trip?")) {
      try {
        await deleteDoc(doc(db, 'trips', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `trips/${id}`);
      }
    }
  };

  const handleViewTrip = (trip: any) => {
    dispatch({ type: 'SET_TRIP', payload: trip });
    dispatch({ type: 'SET_PAGE', payload: 'map' });
  };

  return (
    <div className="h-full bg-bg-primary overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Agenda</h1>
          <p className="text-text-secondary">Manage your upcoming adventures.</p>
        </div>
        <button 
          onClick={() => dispatch({ type: 'SET_PAGE', payload: 'plan' })}
          className="w-12 h-12 bg-ios-blue text-white rounded-2xl flex items-center justify-center shadow-lg shadow-ios-blue/20 active:scale-90 transition-all"
        >
          <Plus size={24} />
        </button>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={40} className="text-ios-blue animate-spin mb-4" />
            <p className="text-text-secondary">Loading your trips...</p>
          </div>
        ) : (
          <>
            {trips.map((trip) => (
              <div 
                key={trip.id} 
                onClick={() => handleViewTrip(trip)}
                className="ios-card group cursor-pointer active:scale-[0.98] transition-all animate-fade-in"
              >
                <div className="relative h-40">
                  <img 
                    src={`https://picsum.photos/seed/${trip.city.name}/800/400`} 
                    alt={trip.city.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{trip.city.emoji}</span>
                      <h3 className="text-xl font-bold">{trip.city.name}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs opacity-80">
                      <MapPin size={12} />
                      <span>{trip.city.country}</span>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold">
                    {trip.days} DAYS
                  </div>
                </div>
                
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-ios-blue/10 text-ios-blue rounded-xl flex items-center justify-center">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-secondary uppercase tracking-wider">Status</p>
                      <p className="text-sm font-medium capitalize">{trip.status || 'Planned'}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(trip.id);
                      }}
                      className="p-2 text-text-secondary hover:text-ios-red transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                    <button className="p-2 text-ios-blue">
                      <ChevronRight size={24} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {trips.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-50">
                <Calendar size={64} className="text-ios-blue" />
                <h2 className="text-xl font-bold">No Trips Scheduled</h2>
                <p className="max-w-xs">Start planning your next journey in the Plan tab.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
