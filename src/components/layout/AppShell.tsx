import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  Flame,
  Home,
  LayoutGrid,
  Menu,
  NotebookPen,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { ScreenId, ThemeId, TimeOfDayOverride } from '../../domain/models';
import { usePlannerStore } from '../../store/usePlannerStore';

interface NavItem {
  id: ScreenId;
  label: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', shortcut: '1', icon: Home },
  { id: 'tasks', label: 'Tasks', shortcut: '2', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', shortcut: '3', icon: Calendar },
  { id: 'pinboard', label: 'Pinboard', shortcut: '4', icon: LayoutGrid },
  { id: 'focus', label: 'Focus', shortcut: '5', icon: Flame },
  { id: 'tracker', label: 'Time Tracker', shortcut: '6', icon: Clock },
  { id: 'journal', label: 'Goals & Journal', shortcut: '7', icon: NotebookPen },
  { id: 'rewards', label: 'Rewards & Library', shortcut: '8', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'meadow', label: 'Meadow' },
  { id: 'koi', label: 'Koi Pond' },
  { id: 'coral', label: 'Coral Reef' },
  { id: 'night', label: 'Night Sky' },
  { id: 'winter', label: 'Winter Village' },
];

const TOD_OPTIONS: { id: TimeOfDayOverride; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'morning', label: 'Morning' },
  { id: 'day', label: 'Day' },
  { id: 'evening', label: 'Evening' },
  { id: 'night', label: 'Night' },
];

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    activeScreen,
    setActiveScreen,
    theme,
    setTheme,
    timeOfDayOverride,
    setTimeOfDayOverride,
    setQuickAddOpen,
    setSearchOpen,
  } = usePlannerStore();

  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* DESKTOP SIDEBAR (1024px+) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-5 z-30">
        <div className="flex items-center gap-3 px-2 mb-6">
          <img src="/icons/komorebi-logo.svg" alt="Komorebi" className="w-9 h-9 rounded-xl shadow-sm" />
          <div>
            <div className="font-serif-heading text-lg font-semibold leading-tight">Komorebi</div>
            <div className="text-xs text-[var(--text-muted)]">Arun’s 2027 Studio</div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setQuickAddOpen(true)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Task
            <kbd className="ml-auto text-[10px] opacity-80 bg-black/15 px-1.5 py-0.5 rounded">N</kbd>
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            title="Search (/)"
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Desktop navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.shortcut && (
                  <span className="ml-auto text-[11px] font-mono-num text-[var(--text-muted)]">
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Theme & Time-of-day quick switcher */}
        <div className="pt-4 mt-4 border-t border-[var(--border-soft)] space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] px-1">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Theme
            </span>
            <select
              aria-label="Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as ThemeId)}
              className="bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-lg px-2 py-1 text-xs border border-[var(--border-soft)]"
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] px-1">
            <span className="flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" /> Sky
            </span>
            <select
              aria-label="Time of day"
              value={timeOfDayOverride}
              onChange={(e) => setTimeOfDayOverride(e.target.value as TimeOfDayOverride)}
              className="bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-lg px-2 py-1 text-xs border border-[var(--border-soft)]"
            >
              {TOD_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>

      {/* TABLET ICON RAIL (768px–1023px) */}
      <aside className="hidden md:flex lg:hidden md:w-20 md:flex-col md:fixed md:inset-y-0 items-center border-r border-[var(--border-soft)] bg-[var(--bg-surface)] py-5 gap-2 z-30">
        <img src="/icons/komorebi-logo.svg" alt="Komorebi" className="w-9 h-9 rounded-xl mb-3" />
        <button
          onClick={() => setQuickAddOpen(true)}
          title="Quick Add (N)"
          className="w-11 h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center mb-2 shadow-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
        <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto" aria-label="Tablet navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                title={item.label}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-20 lg:pl-64 pb-24 md:pb-8">
        {/* Mobile Top Bar (<768px) */}
        <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-[var(--bg-page)]/90 backdrop-blur-md border-b border-[var(--border-soft)]">
          <div className="flex items-center gap-2.5">
            <img src="/icons/komorebi-logo.svg" alt="Komorebi" className="w-8 h-8 rounded-lg" />
            <span className="font-serif-heading text-lg font-semibold">Komorebi</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="w-11 h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveScreen('settings')}
              aria-label="Settings"
              className="w-11 h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 md:px-6 lg:px-8 pt-4 md:pt-6">
          {children}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION (<768px) — Today, Calendar, centre "+", Journal, More */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-soft)] px-2 pt-1.5 pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          <button
            onClick={() => setActiveScreen('today')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeScreen === 'today' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Today</span>
          </button>

          <button
            onClick={() => setActiveScreen('calendar')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeScreen === 'calendar' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>Calendar</span>
          </button>

          <div className="flex justify-center">
            <button
              onClick={() => setQuickAddOpen(true)}
              aria-label="Quick add task"
              className="w-12 h-12 -mt-4 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] shadow-lg flex items-center justify-center active:scale-95 transition"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <button
            onClick={() => setActiveScreen('journal')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeScreen === 'journal' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <NotebookPen className="w-5 h-5" />
            <span>Journal</span>
          </button>

          <button
            onClick={() => setMoreOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              ['tasks', 'pinboard', 'focus', 'tracker', 'rewards', 'settings'].includes(activeScreen)
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* MOBILE "MORE" BOTTOM SHEET */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full bg-[var(--bg-surface)] rounded-t-3xl p-5 pb-safe border-t border-[var(--border-soft)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-heading text-lg font-semibold">All Spaces</h3>
              <button
                onClick={() => setMoreOpen(false)}
                className="w-11 h-11 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveScreen(item.id);
                      setMoreOpen(false);
                    }}
                    className={`min-h-[68px] p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-xs font-medium border ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--bg-elevated)] border-transparent text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-center leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
