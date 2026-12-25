import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Flame, Home, LayoutGrid, NotebookPen, Search } from 'lucide-react';
import { useAppDataStore, type PinvaleTab } from './store/useAppDataStore';
import { CalendarView } from './features/calendar/CalendarView';
import { WeekDiaryView } from './features/calendar/WeekDiaryView';
import { PinboardView } from './features/pinboard/PinboardView';
import { FocusDialView } from './features/focus/FocusDialView';
import { TodayView } from './features/today/TodayView';
import { StudyAndTrackerView } from './features/study/StudyAndTrackerView';
import { PetAgentPanel } from './features/pet/PetAgentPanel';

const DESKTOP_TABS: { id: PinvaleTab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'week', label: 'Week' },
  { id: 'pinboard', label: 'Pinboard' },
  { id: 'focus', label: 'Focus' },
  { id: 'study', label: '2027 Study' },
];

const MOBILE_TABS: { id: PinvaleTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'week', label: 'Week', icon: NotebookPen },
  { id: 'pinboard', label: 'Pinboard', icon: LayoutGrid },
  { id: 'focus', label: 'Focus', icon: Flame },
  { id: 'study', label: 'Study', icon: BookOpen },
];

export const App: React.FC = () => {
  const { ready, activeTab, setActiveTab, bootstrap, tickFocus, focusRunning, addTask, selectedDate } =
    useAppDataStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      tickFocus();
    }, 500);
    return () => clearInterval(id);
  }, [focusRunning, tickFocus]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#7C776E]">
        Opening Komorebi...
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      {/* PINVALE TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-2 bg-[#EAE7E1]/85 backdrop-blur-md">
        <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <img src="/icons/komorebi-logo.svg" alt="Komorebi" className="w-9 h-9 rounded-xl shadow-sm" />
            <div>
              <div className="font-serif-heading text-base font-bold tracking-tight leading-none text-[#1F1E1C]">
                Komorebi
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#8C867B] mt-0.5">
                Arun’s 2027 Planner
              </div>
            </div>
          </div>

          {/* Desktop Segmented View Tabs */}
          <nav className="hidden md:flex items-center bg-[#DFDAD1]/80 p-1 rounded-full border border-black/5">
            {DESKTOP_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#1F1E1C] shadow-sm'
                      : 'text-[#6E6960] hover:text-[#1F1E1C]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen((o) => !o)}
              className="w-9 h-9 rounded-full bg-white hover:bg-[#FAF8F4] border border-[#E2DCD2] text-[#3D3933] flex items-center justify-center shadow-sm transition cursor-pointer"
              title="Search notes"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setQuickOpen(true)}
              className="px-4 py-2 rounded-full bg-[#E8503A] hover:bg-[#D13F2A] text-white text-xs font-bold shadow-md shadow-[#E8503A]/25 transition active:scale-95 cursor-pointer"
            >
              + New task
            </button>
          </div>
        </div>

        {/* Search Drawer */}
        {searchOpen && (
          <div className="max-w-[1380px] mx-auto mt-2.5">
            <div className="bg-white rounded-full px-4 py-2 border border-[#E2DCD2] shadow-sm flex items-center gap-2">
              <Search className="w-4 h-4 text-[#8C867B] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sticky notes and tasks..."
                className="w-full text-sm bg-transparent outline-none text-[#1F1E1C]"
              />
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
                className="text-xs font-bold text-[#8C867B] hover:text-[#1F1E1C] px-2 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN WORKSPACE */}
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-2">
        {activeTab === 'calendar' && <CalendarView searchQuery={searchQuery} />}
        {activeTab === 'week' && <WeekDiaryView />}
        {activeTab === 'pinboard' && <PinboardView searchQuery={searchQuery} />}
        {activeTab === 'focus' && <FocusDialView />}
        {activeTab === 'today' && <TodayView />}
        {activeTab === 'study' && <StudyAndTrackerView />}
      </main>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E0D6] px-1 pt-1.5 pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-6 items-center max-w-md mx-auto">
          {MOBILE_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
                  active ? 'text-[#E8503A]' : 'text-[#8C867B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* QUICK NEW TASK MODAL */}
      {quickOpen && (
        <div
          onClick={() => setQuickOpen(false)}
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!quickTitle.trim()) return;
              await addTask(quickTitle, selectedDate);
              setQuickTitle('');
              setQuickOpen(false);
            }}
            className="modal-card w-full max-w-md bg-white rounded-3xl p-6 border border-[#ECE8E0] space-y-4"
          >
            <h3 className="font-display text-2xl font-bold text-[#1F1E1C]">New Task ({selectedDate})</h3>
            <input
              type="text"
              autoFocus
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="e.g. HTML Video #6 + Notes..."
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-sm outline-none focus:border-[#E8503A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="px-4 py-2 rounded-full bg-[#F4F1EC] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#E8503A] text-white text-xs font-bold cursor-pointer"
              >
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cute Side-Panel Digital Pet AI Companion */}
      <PetAgentPanel />
    </div>
  );
};
