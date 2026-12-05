import React from 'react';
import { AuthPage } from './components/AuthPage';
import { ChatPage } from './components/ChatPage';
import { CirclesPage } from './components/CirclesPage';
import { EventsPage } from './components/EventsPage';
import { FeedPage } from './components/FeedPage';
import { Navbar } from './components/Navbar';
import { NotificationsPage } from './components/NotificationsPage';
import { ProfilePage } from './components/ProfilePage';
import { SearchPage } from './components/SearchPage';
import { ToastBanner } from './components/ToastBanner';
import { AppProvider, useApp } from './context/AppContext';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Speak Up Circle render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Speak Up Circle
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Something went wrong while loading the interface.
            </p>
            <p className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppShell() {
  const { currentUser, isInitializing, activePage } = useApp();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-indigo-200 border-t-indigo-600 dark:border-slate-800 dark:border-t-indigo-400" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading Speak Up Circle...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <AuthPage />
        <ToastBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:flex">
      <Navbar />

      <main className="min-w-0 flex-1 pb-20 md:pb-6">
        {activePage === 'circles' && <CirclesPage />}
        {activePage === 'events' && <EventsPage />}
        {activePage === 'feed' && <FeedPage />}
        {activePage === 'search' && <SearchPage />}
        {activePage === 'chat' && <ChatPage />}
        {activePage === 'notifications' && <NotificationsPage />}
        {activePage === 'profile' && <ProfilePage />}
      </main>

      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </AppErrorBoundary>
  );
}
