import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Flame, Home, LayoutGrid, Menu, NotebookPen, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppDataStore, type PinvaleTab } from './store/useAppDataStore';
import { TodayView } from './features/today/TodayView';
import { CalendarView } from './features/calendar/CalendarView';
import { WeekDiaryView } from './features/calendar/WeekDiaryView';
import { PinboardView } from './features/pinboard/PinboardView';
import { FocusDialView } from './features/focus/FocusDialView';
import { StudyAndTrackerView } from './features/study/StudyAndTrackerView';

const TABS: { id: PinvaleTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'week', label: 'Week', icon: NotebookPen },
  { id: 'pinboard', label: 'Pinboard', icon: LayoutGrid },
  { id: 'focus', label: 'Focus', icon: Flame },
  { id: 'study', label: '2027 Study', icon: BookOpen },
];

export const App: React.FC = () => {
  const { ready, activeTab, setActiveTab, bootstrap, tickFocus, focusRunning, gamification, settings } =
    useAppDataStore();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Timestamp-accurate focus timer ticker (survives background tabs)
  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      tickFocus();
    }, 500);
    return () => clearInterval(id);
  }, [focusRunning, tickFocus]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-page)] text-[var(--text-secondary)] text-sm">
        Opening your planner...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] pb-24 md:pb-10 transition-colors duration-500">
      {/* Clean Top Desk Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/90 backdrop-blur-md border-b border-[var(--border-soft)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/icons/komorebi-logo.svg" alt="Komorebi" className="w-8 h-8 rounded-xl shadow-xs" />
            <div>
              <span className="font-serif-heading text-lg font-semibold">Komorebi</span>
              <span className="hidden xl:inline text-xs text-[var(--text-muted)] ml-2">
                2027 Quiet Planner
              </span>
            </div>
          </div>

          {/* Desktop 6-Tab Pill Switcher */}
          <nav className="hidden md:flex items-center gap-1 bg-[var(--bg-elevated)] p-1 rounded-2xl border border-[var(--border-soft)]">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 text-xs font-mono-num">
            <span className="px-3 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
              🔥 {gamification?.codingStreak || 0}d • Lv.{gamification?.level || 1}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content with Smooth Page Transitions */}
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={settings?.reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={settings?.reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'today' && <TodayView />}
            {activeTab === 'calendar' && <CalendarView />}
            {activeTab === 'week' && <WeekDiaryView />}
            {activeTab === 'pinboard' && <PinboardView />}
            {activeTab === 'focus' && <FocusDialView />}
            {activeTab === 'study' && <StudyAndTrackerView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-soft)] px-2 pt-1.5 pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {(
            [
              { id: 'today', label: 'Today', icon: Home },
              { id: 'calendar', label: 'Calendar', icon: Calendar },
              { id: 'focus', label: 'Focus', icon: Flame },
              { id: 'pinboard', label: 'Pinboard', icon: LayoutGrid },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{t.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setMoreOpen(true)}
            className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeTab === 'week' || activeTab === 'study'
                ? 'text-[var(--accent)] font-semibold'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Sheet (Week Diary + 2027 Study & Excel Tracker) */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full bg-[var(--bg-surface)] rounded-t-3xl p-5 pb-safe border-t border-[var(--border-soft)] space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-heading text-lg font-semibold">More Spaces</h3>
              <button
                onClick={() => setMoreOpen(false)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setActiveTab(t.id);
                      setMoreOpen(false);
                    }}
                    className={`p-3.5 rounded-2xl flex items-center gap-2.5 text-sm font-medium border ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--bg-elevated)] border-transparent'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{t.label}</span>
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
