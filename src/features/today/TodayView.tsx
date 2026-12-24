import React, { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, FileText, Play, Plus } from 'lucide-react';
import { useAppDataStore } from '../../store/useAppDataStore';
import { HeroScene } from '../../components/scene/HeroScene';
import { WaterGlassCard } from '../../components/widgets/WaterGlassCard';
import { MoodSleepCards } from '../../components/widgets/MoodSleepCards';
import { GrowingTreeCard } from '../../components/widgets/TreeAndBreatheCards';
import type { ThemeId, TimeOfDay, TimeOfDayOverride } from '../../domain/models';

const THEME_ORDER: ThemeId[] = ['meadow', 'koi', 'coral', 'night', 'winter'];

const HABIT_PASTELS = [
  'bg-[#F9E8DB] text-[#4B3222]',
  'bg-[#E4EFE4] text-[#223B26]',
  'bg-[#ECE7F8] text-[#31264D]',
  'bg-[#FAF1D4] text-[#473B17]',
];

function resolveTod(override: TimeOfDayOverride): TimeOfDay {
  if (override !== 'auto') return override;
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'morning';
  if (h >= 11 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'evening';
  return 'night';
}

export const TodayView: React.FC = () => {
  const {
    settings,
    gamification,
    habits,
    habitLogs,
    tasks,
    roadmap,
    todayStudyLog,
    checkin,
    toggleHabit,
    toggleTask,
    addTask,
    addWater,
    undoWater,
    setMood,
    setSleepHours,
    toggleStudyPart,
    toggleLowEnergyMode,
    updateSettings,
    setActiveTab,
  } = useAppDataStore();

  const [habitFilter, setHabitFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [xpPopId, setXpPopId] = useState<string | null>(null);
  const [quickTask, setQuickTask] = useState('');

  const theme: ThemeId = settings?.theme || 'meadow';
  const todOverride: TimeOfDayOverride = settings?.timeOfDayOverride || 'day';
  const timeOfDay = useMemo(() => resolveTod(todOverride), [todOverride]);

  const completedHabitsCount = habits.filter((h) =>
    habitLogs.some((l) => l.habitId === h.id && l.completed)
  ).length;

  const filteredHabits = habits.filter((h) => {
    const isDone = habitLogs.some((l) => l.habitId === h.id && l.completed);
    if (habitFilter === 'todo') return !isDone;
    if (habitFilter === 'done') return isDone;
    return true;
  });

  const todayKey = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = tasks.filter((t) => t.date === todayKey);
  const activeMod = roadmap.find((m) => m.id === (todayStudyLog?.moduleId || 'mod-jan')) || roadmap[0];

  const handleHabitTap = async (habitId: string) => {
    const wasDone = habitLogs.some((l) => l.habitId === habitId && l.completed);
    await toggleHabit(habitId);
    if (!wasDone) {
      setXpPopId(habitId);
      setTimeout(() => setXpPopId(null), 900);
    }
  };

  const handleCycleTheme = () => {
    const idx = THEME_ORDER.indexOf(theme);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    updateSettings({ theme: next });
  };

  return (
    <div className="space-y-5">
      {/* STORYBOOK ILLUSTRATED HERO (changes with Time of Day + 5 Themes!) */}
      <HeroScene
        userName={settings?.userName || 'Arun'}
        dateLabel={format(new Date(), 'EEEE d MMMM.')}
        theme={theme}
        timeOfDay={timeOfDay}
        todOverride={todOverride}
        bloomCount={completedHabitsCount}
        totalHabits={habits.length}
        xp={gamification?.xp || 0}
        streak={gamification?.codingStreak || 0}
        reducedMotion={!!settings?.reducedMotion}
        onChangeTod={(tod) => updateSettings({ timeOfDayOverride: tod })}
        onCycleTheme={handleCycleTheme}
      />

      {/* MULTI-COLUMN DASHBOARD (Desktop 12-col / Mobile 1-col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Habits + Today's Study + Today's Checklist */}
        <div className="lg:col-span-7 space-y-5">
          {/* Pastel Habit Cards with All / To do / Done filters */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All ${habits.length}` },
                    { id: 'todo', label: `To do ${habits.length - completedHabitsCount}` },
                    { id: 'done', label: `Done ${completedHabitsCount}` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    onClick={() => setHabitFilter(pill.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                      habitFilter === pill.id
                        ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-soft)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[var(--text-muted)]">
                Complete a habit to bloom ✨
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-3">
              {filteredHabits.map((h, idx) => {
                const done = habitLogs.some((l) => l.habitId === h.id && l.completed);
                const pastel = HABIT_PASTELS[idx % HABIT_PASTELS.length];
                return (
                  <motion.button
                    key={h.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleHabitTap(h.id)}
                    className={`relative p-4 rounded-3xl text-left transition cursor-pointer shadow-xs border border-black/5 min-h-[112px] flex flex-col justify-between ${pastel} ${
                      done ? 'opacity-90' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                          done ? 'bg-[#3D6B4F] border-[#3D6B4F] text-white' : 'bg-white/70 border-black/15'
                        }`}
                      >
                        {done && <Check className="w-4 h-4" />}
                      </span>
                      <span className="text-xs font-mono-num font-semibold opacity-80">
                        🔥 {h.streak}
                      </span>
                    </div>

                    <AnimatePresence>
                      {xpPopId === h.id && (
                        <motion.span
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: -10 }}
                          exit={{ opacity: 0 }}
                          className="absolute right-4 top-10 text-xs font-bold text-[#3D6B4F]"
                        >
                          +15 XP
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <div>
                      <div className={`text-sm font-semibold leading-snug ${done ? 'line-through opacity-70' : ''}`}>
                        {h.icon} {h.title}
                      </div>
                      <div className="text-[11px] opacity-70 mt-0.5">
                        {done ? 'Done' : 'Not yet'}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* Arun's Evening Coding Card (20:45–22:00) */}
          {activeMod && todayStudyLog && (
            <section className="paper-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--accent)]">
                    Evening Coding Only (20:45–22:00)
                  </span>
                  <h2 className="font-serif-heading text-xl font-semibold">
                    {activeMod.monthRange}: {activeMod.title}
                  </h2>
                </div>
                <button
                  onClick={toggleLowEnergyMode}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer border ${
                    todayStudyLog.mode === 'low-energy'
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-soft)]'
                  }`}
                >
                  {todayStudyLog.mode === 'low-energy' ? '🌙 Low-Energy (20m)' : '⚡ Full Video (45m)'}
                </button>
              </div>

              <div className="text-xs text-[var(--text-secondary)]">
                Video #{todayStudyLog.videoNumber} • Module progress: {activeMod.completedVideos}/{activeMod.totalVideos} videos
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => toggleStudyPart('completeVideo')}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
                >
                  ✓ Video #{todayStudyLog.videoNumber} Done (+25 XP)
                </button>
                <button
                  onClick={() => toggleStudyPart('notesDone')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer flex items-center gap-1.5 ${
                    todayStudyLog.notesDone
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-soft)]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Notes
                </button>
                <button
                  onClick={() => toggleStudyPart('codeTyped')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                    todayStudyLog.codeTyped
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-soft)]'
                  }`}
                >
                  {'</>'} Code Typed
                </button>
                <button
                  onClick={() => setActiveTab('focus')}
                  className="ml-auto px-3.5 py-2 rounded-xl bg-[#D95338] text-white text-xs font-semibold cursor-pointer flex items-center gap-1"
                >
                  <Play className="w-3.5 h-3.5" /> Focus Dial
                </button>
              </div>
            </section>
          )}

          {/* Today's Top Tasks */}
          <section className="paper-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-heading text-lg font-semibold">Today’s Tasks</h2>
              <span className="text-xs font-mono-num text-[var(--text-muted)]">
                {todayTasks.filter((t) => t.completed).length} of {todayTasks.length} done
              </span>
            </div>

            <div className="space-y-2">
              {todayTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleTask(t.id)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-soft)] text-left cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      t.completed ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'bg-white border-[var(--border-strong)]'
                    }`}
                  >
                    {t.completed && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className={`text-sm flex-1 ${t.completed ? 'line-through opacity-50' : ''}`}>
                    {t.title}
                  </span>
                  {t.time && <span className="text-xs font-mono-num text-[var(--text-muted)]">{t.time}</span>}
                </button>
              ))}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!quickTask.trim()) return;
                await addTask(quickTask, todayKey);
                setQuickTask('');
              }}
              className="flex gap-2 pt-1"
            >
              <input
                type="text"
                value={quickTask}
                onChange={(e) => setQuickTask(e.target.value)}
                placeholder="+ Add task for today..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </section>
        </div>

        {/* RIGHT COLUMN: Animated Water Glass + Mood/Sleep + Growing Tree */}
        <div className="lg:col-span-5 space-y-5">
          <WaterGlassCard
            waterMl={checkin?.waterMl || 0}
            goalMl={settings?.waterGoalMl || 2500}
            onPour={addWater}
            onUndo={undoWater}
          />
          <MoodSleepCards
            mood={checkin?.mood}
            sleepHours={checkin?.sleepHours || 7}
            onSelectMood={setMood}
            onChangeSleep={setSleepHours}
          />
          <GrowingTreeCard
            xp={gamification?.xp || 0}
            level={gamification?.level || 1}
            streak={gamification?.codingStreak || 0}
          />
        </div>
      </div>
    </div>
  );
};
