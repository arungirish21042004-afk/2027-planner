import React, { useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { HeroCanvas } from './components/scene/HeroCanvas';
import { getGreeting, resolveTimeOfDay, usePlannerStore } from './store/usePlannerStore';
import type { ScreenId } from './domain/models';

const SCREEN_SHORTCUTS: Record<string, ScreenId> = {
  '1': 'today',
  '2': 'tasks',
  '3': 'calendar',
  '4': 'pinboard',
  '5': 'focus',
  '6': 'tracker',
  '7': 'journal',
  '8': 'rewards',
};

export const App: React.FC = () => {
  const {
    activeScreen,
    setActiveScreen,
    theme,
    timeOfDayOverride,
    reducedMotion,
    bloomCount,
    triggerBloom,
    quickAddOpen,
    setQuickAddOpen,
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
  } = usePlannerStore();

  const timeOfDay = useMemo(
    () => resolveTimeOfDay(timeOfDayOverride),
    [timeOfDayOverride]
  );

  // Sync CSS theme + time-of-day + reduced motion attributes on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-tod', timeOfDay);
    root.setAttribute('data-reduced-motion', String(reducedMotion));
  }, [theme, timeOfDay, reducedMotion]);

  // Desktop keyboard shortcuts: N = new task, / = search, 1-8 = switch screen, Esc = close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if (e.key === 'Escape') {
        setQuickAddOpen(false);
        setSearchOpen(false);
        return;
      }
      if (typing) return;

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setQuickAddOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (SCREEN_SHORTCUTS[e.key]) {
        e.preventDefault();
        setActiveScreen(SCREEN_SHORTCUTS[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveScreen, setQuickAddOpen, setSearchOpen]);

  const greeting = getGreeting(timeOfDay, 'Arun');
  const todayLabel = format(new Date(), 'EEEE, d MMMM yyyy');

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScreen}
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="space-y-5"
        >
          {/* Wide Hero Scene on Today (responsive height for mobile vs desktop) */}
          {activeScreen === 'today' ? (
            <>
              <section className="paper-card overflow-hidden relative">
                <div className="h-44 sm:h-52 lg:h-60 w-full relative">
                  <HeroCanvas
                    theme={theme}
                    timeOfDay={timeOfDay}
                    bloomCount={bloomCount}
                    reducedMotion={reducedMotion}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white drop-shadow-sm">
                    <div>
                      <p className="text-xs uppercase tracking-wider opacity-90 font-medium">
                        {todayLabel}
                      </p>
                      <h1 className="font-serif-heading text-2xl sm:text-3xl font-semibold mt-0.5">
                        {greeting}
                      </h1>
                    </div>
                    <button
                      onClick={triggerBloom}
                      className="px-3.5 py-2 rounded-xl bg-white/20 backdrop-blur-md text-xs font-semibold hover:bg-white/30 transition cursor-pointer"
                    >
                      🌸 Bloom Flower ({bloomCount})
                    </button>
                  </div>
                </div>
              </section>

              {/* Step 2 Shell Preview: Multi-column on Desktop, 2-col Habits + Single Column on Mobile */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-5">
                  <div className="paper-card p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="font-serif-heading text-lg font-semibold">Today’s Study — Jan (HTML)</h2>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                        Step 2 Shell Ready
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Evening coding block (20:45–22:00), Low-Energy Mode, and 2027 Java Full Stack tracker will be wired in Step 3.
                    </p>
                  </div>

                  <div className="paper-card p-5">
                    <h2 className="font-serif-heading text-lg font-semibold mb-3">Habits</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                      {['Wake on Ladder', '45m Coding Video', 'Notes & Code', 'No Phone 22:00'].map((h) => (
                        <div
                          key={h}
                          className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] min-h-[76px] flex flex-col justify-between"
                        >
                          <span className="text-xs text-[var(--text-muted)]">Habit</span>
                          <span className="text-sm font-semibold">{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <div className="paper-card p-5">
                    <h2 className="font-serif-heading text-lg font-semibold mb-2">Gradual Wake Ladder</h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Current target: <span className="font-mono-num font-semibold text-[var(--text-primary)]">07:30</span> wake →{' '}
                      <span className="font-mono-num font-semibold text-[var(--text-primary)]">08:30</span> leave (Goal: 07:00).
                    </p>
                  </div>
                  <div className="paper-card p-5">
                    <h2 className="font-serif-heading text-lg font-semibold mb-2">Water, Mood & Sleep</h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Interactive hydration glass, 5-option mood check, and sleep slider arrive in Step 3.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <section className="paper-card p-6 sm:p-8">
              <p className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-1">
                Komorebi Workspace
              </p>
              <h1 className="font-serif-heading text-2xl sm:text-3xl font-semibold capitalize mb-2">
                {activeScreen}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] max-w-xl">
                Navigation, responsive shell, keyboard shortcuts (1–8, N, /, Esc), themes, and Canvas sky/pond are active. Full features for this screen will be built in the upcoming steps.
              </p>
            </section>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Quick Add Modal / Bottom Sheet */}
      {quickAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setQuickAddOpen(false)}
        >
          <div
            className="w-full md:max-w-md bg-[var(--bg-surface)] rounded-t-3xl md:rounded-3xl p-6 pb-safe border border-[var(--border-soft)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif-heading text-xl font-semibold mb-2">Quick Add Task</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Task persistence with Dexie IndexedDB will be wired in Step 3.
            </p>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Watch HTML Video #3 + type code"
              className="w-full px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setQuickAddOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] text-sm font-medium cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-soft)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, sticky notes, journal..."
              className="w-full px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
            />
          </div>
        </div>
      )}
    </AppShell>
  );
};
