/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { PlanPage } from './pages/PlanPage';
import { MapPage } from './pages/MapPage';
import { SocialPage } from './pages/SocialPage';
import { ProfilePage } from './pages/ProfilePage';
import { AgendaPage } from './pages/AgendaPage';
import { AuthPage } from './pages/AuthPage';

function AppContent() {
  const { state } = useApp();

  if (!state.isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="w-12 h-12 border-4 border-ios-blue/30 border-t-ios-blue rounded-full animate-spin" />
      </div>
    );
  }

  if (!state.isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <Layout>
      {state.currentPage === 'plan' && <PlanPage />}
      {state.currentPage === 'agenda' && <AgendaPage />}
      {state.currentPage === 'map' && <MapPage />}
      {state.currentPage === 'social' && <SocialPage />}
      {state.currentPage === 'profile' && <ProfilePage />}
    </Layout>
  );
}

import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
