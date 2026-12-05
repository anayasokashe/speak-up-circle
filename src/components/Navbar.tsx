import {
  Bell,
  Calendar,
  Compass,
  Home,
  LogOut,
  MessageCircle,
  MessageSquareText,
  Moon,
  Search,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageRoute } from '../types';
import { Avatar } from './Avatar';

interface NavItem {
  id: PageRoute;
  label: string;
  mobileLabel: string;
  icon: typeof Home;
  badge?: number;
}

export function Navbar() {
  const {
    currentUser,
    activePage,
    viewedProfileId,
    unreadMessagesCount,
    unreadNotificationsCount,
    theme,
    toggleTheme,
    navigateTo,
    openUserProfile,
    logout,
  } = useApp();

  if (!currentUser) {
    return null;
  }

  const navItems: NavItem[] = [
    { id: 'circles', label: 'Circles', mobileLabel: 'Circles', icon: Compass },
    { id: 'events', label: 'Events', mobileLabel: 'Events', icon: Calendar },
    { id: 'feed', label: 'Feed', mobileLabel: 'Feed', icon: Home },
    { id: 'search', label: 'People', mobileLabel: 'People', icon: Search },
    {
      id: 'chat',
      label: 'Chat',
      mobileLabel: 'Chat',
      icon: MessageSquareText,
      badge: unreadMessagesCount,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      mobileLabel: 'Alerts',
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { id: 'profile', label: 'Profile', mobileLabel: 'Profile', icon: UserIcon },
  ];

  const mobileBottomItems = navItems.filter((item) =>
    ['circles', 'events', 'feed', 'chat', 'profile'].includes(item.id)
  );

  const isNavItemActive = (itemId: PageRoute) => {
    if (itemId === 'profile') {
      return activePage === 'profile' && viewedProfileId === currentUser.id;
    }
    return activePage === itemId;
  };

  return (
    <>
      {/* Mobile Compact Top Bar (52px) */}
      <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
        <button
          type="button"
          onClick={() => navigateTo('circles')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-sky-500 text-white">
            <MessageCircle className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Speak Up Circle
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Daylight theme' : 'Switch to Midnight theme'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('search')}
            aria-label="People"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
              activePage === 'search'
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo('notifications')}
            aria-label="Notifications"
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
              activePage === 'notifications'
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Bell className="h-4 w-4" />
            {unreadNotificationsCount > 0 && (
              <span className="tabular-nums absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => void logout()}
            aria-label="Logout"
            className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-slate-200 md:bg-white dark:md:border-slate-800 dark:md:bg-slate-900 md:sticky md:top-0 md:h-screen">
        <div className="flex h-full flex-col justify-between p-4">
          <div className="overflow-y-auto">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => navigateTo('circles')}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Speak Up Circle
              </span>
            </button>

            {/* Primary Navigation */}
            <nav aria-label="Primary navigation" className="mt-5 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-sm transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                        : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          active
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span className="tabular-nums rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Theme Switcher, Account Card & Logout */}
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-[40px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-indigo-600" />
                )}
                <span>{theme === 'dark' ? 'Daylight Mode' : 'Midnight Mode'}</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400">Switch</span>
            </button>

            <button
              type="button"
              onClick={() => openUserProfile(currentUser.id)}
              className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <Avatar src={currentUser.avatarUrl} name={currentUser.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {currentUser.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  @{currentUser.username}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              className="flex min-h-[40px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Fixed Bottom Tab Bar (56px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                active
                  ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                  : 'font-medium text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.badge && item.badge > 0 ? (
                  <span className="tabular-nums absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span className="truncate">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
