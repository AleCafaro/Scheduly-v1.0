import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plane, LogIn } from 'lucide-react';
import { auth, googleProvider, signInWithPopup } from '../firebase';

export const AuthPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      // AppContext listener will handle the state update
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "Failed to sign in with Google.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-ios-blue rounded-3xl flex items-center justify-center shadow-2xl shadow-ios-blue/30 mb-8 animate-bounce">
        <Plane size={48} className="text-white rotate-45" />
      </div>
      
      <h1 className="text-4xl font-bold tracking-tight mb-2">Scheduly</h1>
      <p className="text-text-secondary mb-12 max-w-xs">
        Your AI-powered travel agent and social network for explorers.
      </p>

      {error && (
        <div className="mb-6 p-3 bg-ios-red/10 text-ios-red text-xs rounded-xl animate-fade-in">
          {error}
        </div>
      )}

      <button
        onClick={handleLogin}
        disabled={loading}
        className="w-full max-w-xs ios-btn-primary flex items-center justify-center gap-3 h-14 text-lg"
      >
        {loading ? (
          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <LogIn size={20} />
            Continue with Google
          </>
        )}
      </button>

      <p className="mt-8 text-xs text-text-secondary opacity-50">
        By continuing, you agree to our Terms and Privacy Policy.
      </p>
    </div>
  );
};
