import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, TripData, ChatMessage, UserProfile } from '../types';

import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  onAuthStateChanged, 
  signOut,
  db,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
  handleFirestoreError,
  OperationType
} from '../firebase';

type Action =
  | { type: 'SET_PAGE'; payload: AppState['currentPage'] }
  | { type: 'SET_TRIP'; payload: TripData | null }
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_PREFERENCES'; payload: string[] }
  | { type: 'LOGIN'; payload: { uid: string; email: string; profile: UserProfile } }
  | { type: 'LOGOUT' }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'SET_AUTH_READY'; payload: boolean }
  | { type: 'CLEAR_CHAT' };

const initialState: AppState = {
  currentPage: 'plan',
  tripData: null,
  chatMessages: [],
  preferences: [],
  savedTrips: [],
  profile: {
    name: 'Traveler',
    avatar: '🧑‍✈️',
    bio: '',
    placesVisited: 0,
    countriesVisited: 0,
    followers: 0,
    following: 0,
  },
  isAuthenticated: false,
  uid: null,
  email: null,
  theme: 'light',
};

interface ExtendedState extends AppState {
  isAuthReady: boolean;
}

const AppContext = createContext<{
  state: ExtendedState;
  dispatch: React.Dispatch<Action>;
} | undefined>(undefined);

function reducer(state: ExtendedState, action: Action): ExtendedState {
  switch (action.type) {
    case 'SET_PAGE':
      return { ...state, currentPage: action.payload };
    case 'SET_TRIP':
      return { ...state, tripData: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, chatMessages: [...state.chatMessages, action.payload] };
    case 'SET_PREFERENCES':
      return { ...state, preferences: action.payload };
    case 'LOGIN':
      return {
        ...state,
        isAuthenticated: true,
        uid: action.payload.uid,
        email: action.payload.email,
        profile: action.payload.profile,
      };
    case 'LOGOUT':
      return { ...initialState, isAuthReady: true };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'UPDATE_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.payload } };
    case 'SET_AUTH_READY':
      return { ...state, isAuthReady: action.payload };
    case 'CLEAR_CHAT':
      return { ...state, chatMessages: [], tripData: null };
    default:
      return state;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, { ...initialState, isAuthReady: false });

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            dispatch({
              type: 'LOGIN',
              payload: {
                uid: user.uid,
                email: user.email!,
                profile: userData as UserProfile
              }
            });
          } else {
            // New user - will be handled by AuthPage onboarding or default
            const newProfile = {
              name: user.displayName || 'Traveler',
              avatar: user.photoURL || '🧑‍✈️',
              bio: '',
              placesVisited: 0,
              countriesVisited: 0,
              followers: 0,
              following: 0,
              uid: user.uid,
              email: user.email!,
              createdAt: serverTimestamp()
            };
            await setDoc(doc(db, 'users', user.uid), newProfile);
            dispatch({
              type: 'LOGIN',
              payload: {
                uid: user.uid,
                email: user.email!,
                profile: newProfile as any
              }
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        dispatch({ type: 'LOGOUT' });
      }
      dispatch({ type: 'SET_AUTH_READY', payload: true });
    });

    return () => unsubscribe();
  }, []);

  // Sync state to local storage for theme/UI preferences
  useEffect(() => {
    localStorage.setItem('scheduly-theme', state.theme);
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Real-time sync for user data if authenticated
  useEffect(() => {
    if (!state.uid) return;

    const unsubscribe = onSnapshot(doc(db, 'users', state.uid), (doc) => {
      if (doc.exists()) {
        dispatch({ type: 'UPDATE_PROFILE', payload: doc.data() as UserProfile });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${state.uid}`);
    });

    return () => unsubscribe();
  }, [state.uid]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
