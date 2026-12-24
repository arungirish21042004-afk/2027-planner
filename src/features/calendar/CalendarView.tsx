import React, { useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { Check, ChevronLeft, ChevronRight, FileText, Play, Plus, StickyNote as StickyIcon, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeroCanvas } from '../../components/scene/HeroCanvas';
import { useAppDataStore } from '../../store/useAppDataStore';
import type { TaskPriority, TimeCategory } from '../../domain/models';

const STICKY_BG: Record<string, string> = {
  butter: 'bg-[#FFF3B0] text-[#3B3317]',
  sage: 'bg-[#DCEFD8] text-[#1E3A24]',
  sky: 'bg-[#D9ECFA] text-[#1B354B]',
  blush: 'bg-[#FADCE0] text-[#4A1F28]',
  cream: 'bg-[#F8F1E3] text-[#3A3328]',
};

export const CalendarView: React.FC = () => {
  const {
    selectedDate,
    setSelectedDate,
    tasks,
    stickyNotes,
    settings,
    todayStudyLog,
    roadmap,
    focusRemainingSec,
    focusRunning,
    setActiveTab,
    startFocus,
    pauseFocus,
    addTask,
    toggleTask,
    deleteTask,
    toggleStudyPart,
    toggleLowEnergyMode,
    addStickyNote,
  } = useAppDataStore();

  const [monthCursor, setMonthCursor] = useState(new Date());
  const [tearMode, setTearMode] = useState<'month' | 'day'>('month');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCat, setNewTaskCat] = useState<TimeCategory>('Study');
  const [newTaskPrio, setNewTaskPrio] = useState<TaskPriority>('medium');
  const [quickPinText, setQuickPinText] = useState('');

  const monthStart = startOfMonth(monthCursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(monthCursor), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const selectedDayTasks = tasks.filter((t) => t.date === selectedDate);
  const selectedDayNotes = stickyNotes.filter((n) => n.pinnedDate === selectedDate);
  const activeMod = roadmap.find((m) => m.id === (todayStudyLog?.moduleId || 'mod-jan')) || roadmap[0];

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await addTask(newTaskTitle, selectedDate, newTaskCat, newTaskPrio);
    setNewTaskTitle('');
  };

  const handlePinNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPinText.trim()) return;
    await addStickyNote(quickPinText, 'butter', selectedDate);
    setQuickPinText('');
  };

  const mins = String(Math.floor(focusRemainingSec / 60)).padStart(2, '0');
  const secs = String(focusRemainingSec % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT / MAIN: Illustrated Tear-Off Calendar OR Tear-Off Day Sheet */}
      <section className="lg:col-span-8 paper-card overflow-hidden">
        {/* Top Illustrated Banner */}
        <div className="h-28 sm:h-32 relative overflow-hidden">
          <HeroCanvas
            theme={settings?.theme || 'meadow'}
            timeOfDay="day"
            bloomCount={4}
            reducedMotion={!!settings?.reducedMotion}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent pointer-events-none" />
          <div className="absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMonthCursor(subMonths(monthCursor, 1))}
                aria-label="Previous month"
                className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h1 className="font-serif-heading text-xl sm:text-2xl font-semibold drop-shadow-xs">
                {format(monthCursor, 'MMMM yyyy')}
              </h1>
              <button
                onClick={() => setMonthCursor(addMonths(monthCursor, 1))}
                aria-label="Next month"
                className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 bg-black/25 backdrop-blur-md p-1 rounded-xl text-xs font-medium">
              <button
                onClick={() => setTearMode('month')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition ${
                  tearMode === 'month' ? 'bg-white text-[#2E2A24] font-semibold' : 'text-white/90'
                }`}
              >
                Month Grid
              </button>
              <button
                onClick={() => setTearMode('day')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition ${
                  tearMode === 'day' ? 'bg-white text-[#2E2A24] font-semibold' : 'text-white/90'
                }`}
              >
                Tear-Off Day
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tearMode === 'month' ? (
            <motion.div
              key={format(monthCursor, 'yyyy-MM')}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="p-3 sm:p-5"
            >
              <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] pb-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {days.map((day) => {
                  const key = format(day, 'yyyy-MM-dd');
                  const inMonth = isSameMonth(day, monthCursor);
                  const selected = key === selectedDate;
                  const today = isToday(day);
                  const dayTasks = tasks.filter((t) => t.date === key);
                  const dayNotes = stickyNotes.filter((n) => n.pinnedDate === key);

                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedDate(key)}
                      className={`min-h-[68px] sm:min-h-[84px] p-1.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                          : 'border-[var(--border-soft)] bg-[var(--bg-page)] hover:bg-[var(--bg-elevated)]'
                      } ${!inMonth ? 'opacity-40' : ''}`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`text-xs font-mono-num font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                            today ? 'bg-[var(--accent)] text-white' : ''
                          }`}
                        >
                          {format(day, 'd')}
                        </span>
                        {dayTasks.length > 0 && (
                          <span className="text-[10px] font-mono-num text-[var(--text-muted)]">
                            {dayTasks.filter((t) => t.completed).length}/{dayTasks.length}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 w-full overflow-hidden mt-1">
                        {dayNotes.slice(0, 1).map((n) => (
                          <div
                            key={n.id}
                            className={`text-[10px] px-1.5 py-0.5 rounded truncate font-medium ${STICKY_BG[n.color] || STICKY_BG.butter}`}
                          >
                            📌 {n.text.split('\n')[0]}
                          </div>
                        ))}
                        {dayTasks.slice(0, dayNotes.length ? 1 : 2).map((t) => (
                          <div
                            key={t.id}
                            className={`text-[10px] px-1.5 py-0.5 rounded truncate ${
                              t.completed
                                ? 'line-through opacity-50 bg-[var(--bg-elevated)]'
                                : 'bg-[var(--bg-surface)] border border-[var(--border-soft)]'
                            }`}
                          >
                            {t.title}
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            /* TEAR-OFF DAY PAGE (Exactly like Pinvale video!) */
            <motion.div
              key={`tear-${selectedDate}`}
              initial={{ opacity: 0, rotateX: -12 }}
              animate={{ opacity: 1, rotateX: 0 }}
              exit={{ opacity: 0, rotateX: 12 }}
              transition={{ duration: 0.25 }}
              className="p-5 sm:p-7 bg-[var(--bg-surface)]"
            >
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="sm:w-44 shrink-0 border-b sm:border-b-0 sm:border-r border-[var(--border-soft)] pb-4 sm:pb-0 sm:pr-5">
                  <div className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                    {format(new Date(`${selectedDate}T00:00:00`), 'MMMM yyyy')}
                  </div>
                  <div className="font-serif-heading text-6xl font-bold text-[var(--text-primary)] leading-none mt-1">
                    {format(new Date(`${selectedDate}T00:00:00`), 'd')}
                  </div>
                  <div className="text-lg font-medium text-[var(--text-secondary)] mt-1">
                    {format(new Date(`${selectedDate}T00:00:00`), 'EEEE')}
                  </div>
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {selectedDayNotes.map((n) => (
                      <div
                        key={n.id}
                        className={`w-full sm:w-52 p-4 rounded-xl shadow-md border border-black/5 rotate-[-1deg] ${STICKY_BG[n.color] || STICKY_BG.butter}`}
                      >
                        <div className="text-xs opacity-60 mb-1">📌 Pinned Note</div>
                        <p className="text-sm font-medium whitespace-pre-line">{n.text}</p>
                      </div>
                    ))}
                    {selectedDayNotes.length === 0 && (
                      <p className="text-sm text-[var(--text-muted)]">No sticky note pinned to this day yet.</p>
                    )}
                  </div>

                  <form onSubmit={handlePinNote} className="flex gap-2">
                    <input
                      type="text"
                      value={quickPinText}
                      onChange={(e) => setQuickPinText(e.target.value)}
                      placeholder="Pin a sticky note to this date..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <StickyIcon className="w-4 h-4" /> Pin
                    </button>
                  </form>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* RIGHT PANEL: Today's Tasks + Today's Java Study + Mini Focus Widget */}
      <aside className="lg:col-span-4 space-y-4">
        {/* Today's Checklist Card */}
        <div className="paper-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="font-mono-num text-xl font-bold text-[var(--accent)] mr-2">
                {format(new Date(`${selectedDate}T00:00:00`), 'dd')}
              </span>
              <span className="font-serif-heading text-lg font-semibold">
                {selectedDate === format(new Date(), 'yyyy-MM-dd')
                  ? 'Today'
                  : format(new Date(`${selectedDate}T00:00:00`), 'EEE, MMM d')}
              </span>
            </div>
            <span className="text-xs font-mono-num text-[var(--text-muted)]">
              {selectedDayTasks.filter((t) => t.completed).length}/{selectedDayTasks.length} done
            </span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {selectedDayTasks.map((t) => (
              <div
                key={t.id}
                className="group flex items-start gap-2.5 p-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-soft)]"
              >
                <button
                  onClick={() => toggleTask(t.id)}
                  aria-label="Toggle task"
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition ${
                    t.completed
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                      : 'border-[var(--border-strong)] bg-white'
                  }`}
                >
                  {t.completed && <Check className="w-3.5 h-3.5" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium leading-snug ${t.completed ? 'line-through opacity-50' : ''}`}>
                    {t.title}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-[var(--text-muted)]">
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)]">{t.category}</span>
                    {t.time && <span className="font-mono-num">{t.time}</span>}
                  </div>
                </div>
                <button
                  onClick={() => deleteTask(t.id)}
                  aria-label="Delete task"
                  className="opacity-60 hover:opacity-100 text-[var(--text-muted)] hover:text-red-500 p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {selectedDayTasks.length === 0 && (
              <p className="text-sm text-[var(--text-muted)] py-3 text-center">
                No tasks for this day. Add one below!
              </p>
            )}
          </div>

          <form onSubmit={handleAddTask} className="mt-3 pt-3 border-t border-[var(--border-soft)] space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="+ Add task..."
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-2 text-xs">
              <select
                value={newTaskCat}
                onChange={(e) => setNewTaskCat(e.target.value as TimeCategory)}
                className="flex-1 px-2 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-soft)]"
              >
                <option value="Study">Study</option>
                <option value="Work">Work</option>
                <option value="Break">Break</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={newTaskPrio}
                onChange={(e) => setNewTaskPrio(e.target.value as TaskPriority)}
                className="px-2 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-soft)]"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </form>
        </div>

        {/* Today's Evening Coding Card (Arun 2027) */}
        {activeMod && todayStudyLog && (
          <div className="paper-card p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  Evening Coding Only (20:45–22:00)
                </div>
                <h3 className="font-serif-heading text-base font-semibold">
                  {activeMod.monthRange}: {activeMod.title}
                </h3>
              </div>
              <button
                onClick={toggleLowEnergyMode}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border ${
                  todayStudyLog.mode === 'low-energy'
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-soft)]'
                }`}
              >
                {todayStudyLog.mode === 'low-energy' ? '🌙 Low-Energy (20m)' : '⚡ Full (45m)'}
              </button>
            </div>

            <div className="text-xs text-[var(--text-secondary)] mb-3">
              Video #{todayStudyLog.videoNumber} • Progress: {activeMod.completedVideos}/{activeMod.totalVideos} videos
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => toggleStudyPart('completeVideo')}
                className="px-3 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
              >
                ✓ Video #{todayStudyLog.videoNumber} Done
              </button>
              <button
                onClick={() => toggleStudyPart('notesDone')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer flex items-center gap-1 ${
                  todayStudyLog.notesDone
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-soft)]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Notes
              </button>
              <button
                onClick={() => toggleStudyPart('codeTyped')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                  todayStudyLog.codeTyped
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-soft)]'
                }`}
              >
                {'</>'} Code Typed
              </button>
            </div>
          </div>
        )}

        {/* Mini Focus Timer Card */}
        <div className="paper-card p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Focus Timer
            </div>
            <div className="font-mono-num text-2xl font-bold">
              {mins}:{secs}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => (focusRunning ? pauseFocus() : startFocus())}
              className="px-3.5 py-2 rounded-xl bg-[#D65A31] text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              {focusRunning ? 'Pause' : 'Start'}
            </button>
            <button
              onClick={() => setActiveTab('focus')}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs font-medium cursor-pointer"
            >
              Dial →
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
