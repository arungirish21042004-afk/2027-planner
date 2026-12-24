import React, { useState } from 'react';
import { Download, Droplets, Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { useAppDataStore } from '../../store/useAppDataStore';
import { exportTimeEntriesToExcel } from '../../services/excelExport';
import { todayStr } from '../../domain/seedData';
import type { ThemeId, TimeCategory } from '../../domain/models';

export const StudyAndTrackerView: React.FC = () => {
  const {
    settings,
    gamification,
    roadmap,
    revisions,
    englishTag,
    habits,
    habitLogs,
    checkin,
    timeEntries,
    updateModuleVideos,
    toggleRevisionDone,
    setEnglishStatus,
    toggleHabit,
    addWater,
    undoWater,
    setMood,
    setSleepHours,
    recordWakeResult,
    addTimeEntry,
    deleteTimeEntry,
    updateSettings,
    exportJson,
    clearSampleData,
  } = useAppDataStore();

  // Manual Time Tracker state
  const [trackingCat, setTrackingCat] = useState<TimeCategory>('Study');
  const [trackStart, setTrackStart] = useState<number | null>(null);
  const [manualMin, setManualMin] = useState('30');
  const [manualNote, setManualNote] = useState('');

  const handleStopTracking = async () => {
    if (!trackStart) return;
    const now = Date.now();
    const mins = Math.max(1, Math.round((now - trackStart) / 60000));
    const startDate = new Date(trackStart);
    const endDate = new Date(now);
    await addTimeEntry({
      date: todayStr(),
      startTime: startDate.toTimeString().slice(0, 5),
      endTime: endDate.toTimeString().slice(0, 5),
      durationMin: mins,
      category: trackingCat,
      note: 'Live timer entry',
      source: 'manual',
    });
    setTrackStart(null);
  };

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Number(manualMin) || 15);
    const now = new Date();
    const start = new Date(now.getTime() - mins * 60000);
    await addTimeEntry({
      date: todayStr(),
      startTime: start.toTimeString().slice(0, 5),
      endTime: now.toTimeString().slice(0, 5),
      durationMin: mins,
      category: trackingCat,
      note: manualNote.trim() || undefined,
      source: 'manual',
    });
    setManualNote('');
  };

  const studyTotalMin = timeEntries
    .filter((e) => e.category === 'Study')
    .reduce((a, b) => a + b.durationMin, 0);
  const distractionTotalMin = timeEntries
    .filter((e) => e.category === 'Reels' || e.category === 'YouTube')
    .reduce((a, b) => a + b.durationMin, 0);

  const waterGoal = settings?.waterGoalMl || 2500;
  const waterMl = checkin?.waterMl || 0;
  const waterPct = Math.min(100, Math.round((waterMl / waterGoal) * 100));

  return (
    <div className="space-y-6">
      {/* SECTION 1: 2027 Java Full Stack Roadmap + Revision + English Tag */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 paper-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-serif-heading text-xl font-semibold">2027 Java Full Stack Roadmap</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Flexible month-by-month plan • Edit total videos per module
              </p>
            </div>
            <div className="text-xs px-3 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
              Level {gamification?.level || 1} • {gamification?.xp || 0} XP • {gamification?.codingStreak || 0}d Streak
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roadmap.map((mod) => {
              const pct = Math.min(100, Math.round((mod.completedVideos / mod.totalVideos) * 100));
              return (
                <div
                  key={mod.id}
                  className="p-3.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-soft)] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                      {mod.monthRange}
                    </span>
                    <div className="flex items-center gap-1 text-xs font-mono-num">
                      <span>{mod.completedVideos}/</span>
                      <input
                        type="number"
                        min={1}
                        value={mod.totalVideos}
                        onChange={(e) => updateModuleVideos(mod.id, Number(e.target.value))}
                        aria-label={`Total videos for ${mod.title}`}
                        className="w-12 px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-center"
                      />
                    </div>
                  </div>
                  <div className="text-sm font-semibold">{mod.title}</div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div className="h-full bg-[var(--accent)] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-4 space-y-5">
          {/* 1/7/30 Revision Reminders */}
          <div className="paper-card p-5">
            <h3 className="font-serif-heading text-lg font-semibold mb-2">1 / 7 / 30 Day Revisions</h3>
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {revisions.map((r) => (
                <button
                  key={r.id}
                  onClick={() => toggleRevisionDone(r.id)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between cursor-pointer ${
                    r.done
                      ? 'opacity-50 line-through bg-[var(--bg-elevated)] border-transparent'
                      : 'bg-[var(--bg-page)] border-[var(--border-soft)]'
                  }`}
                >
                  <span className="truncate pr-2">{r.topicTitle}</span>
                  <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                    +{r.intervalDays}d
                  </span>
                </button>
              ))}
              {revisions.length === 0 && (
                <p className="text-xs text-[var(--text-muted)]">
                  Complete a video on the Calendar tab to auto-schedule 1, 7, and 30-day revisions.
                </p>
              )}
            </div>
          </div>

          {/* English Optional Tag */}
          <div className="paper-card p-5">
            <h3 className="font-serif-heading text-lg font-semibold mb-1">English Practice (Optional Tag)</h3>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Managed by you — never affects your coding streak.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setEnglishStatus('done')}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  englishTag?.status === 'done'
                    ? 'bg-[var(--accent)] text-white border-transparent'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-soft)]'
                }`}
              >
                ✓ Done Today
              </button>
              <button
                onClick={() => setEnglishStatus('skipped')}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  englishTag?.status === 'skipped'
                    ? 'bg-[var(--text-secondary)] text-white border-transparent'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-soft)]'
                }`}
              >
                Skipped
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 2: Wake Ladder, Habits, Water, Mood & Sleep */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Gradual 5-min Wake Ladder */}
        {settings && (
          <section className="paper-card p-5 space-y-3">
            <h3 className="font-serif-heading text-lg font-semibold">5-Min Gradual Wake Ladder</h3>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Current Target</div>
                <div className="font-mono-num text-xl font-bold">
                  Wake {settings.wakeLadder.currentTargetWake} → Leave {settings.wakeLadder.currentTargetLeave}
                </div>
              </div>
              <span className="text-xs font-mono-num px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                {settings.wakeLadder.consecutiveSuccessDays}/{settings.wakeLadder.requiredDaysPerStep}d
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Goal: Wake 07:00, leave 08:15. Moves -5 min only after 5 successful days.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => recordWakeResult(true)}
                className="flex-1 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
              >
                ✓ Woke On Time
              </button>
              <button
                onClick={() => recordWakeResult(false)}
                className="flex-1 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs font-medium cursor-pointer"
              >
                Missed (Stay)
              </button>
            </div>
          </section>
        )}

        {/* Habits */}
        <section className="paper-card p-5 space-y-3">
          <h3 className="font-serif-heading text-lg font-semibold">Daily Habits</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {habits.map((h) => {
              const done = habitLogs.some((l) => l.habitId === h.id && l.completed);
              return (
                <button
                  key={h.id}
                  onClick={() => toggleHabit(h.id)}
                  className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                    done
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                      : 'bg-[var(--bg-page)] border-[var(--border-soft)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-base">
                    <span>{h.icon}</span>
                    <span className="text-[11px] font-mono-num text-[var(--text-muted)]">🔥 {h.streak}</span>
                  </div>
                  <div className="text-xs font-semibold mt-1.5 leading-snug">{h.title}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Water, Mood & Sleep */}
        <section className="paper-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-heading text-lg font-semibold flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-500" /> Water & Check-In
            </h3>
            <span className="text-xs font-mono-num font-semibold">
              {waterMl} / {waterGoal} ml ({waterPct}%)
            </span>
          </div>
          <div className="h-3 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full bg-sky-400 transition-all" style={{ width: `${waterPct}%` }} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => addWater(250)} className="flex-1 py-1.5 rounded-xl bg-sky-100 text-sky-900 text-xs font-semibold cursor-pointer">
              +250ml
            </button>
            <button onClick={() => addWater(500)} className="flex-1 py-1.5 rounded-xl bg-sky-100 text-sky-900 text-xs font-semibold cursor-pointer">
              +500ml
            </button>
            <button onClick={undoWater} className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] text-xs cursor-pointer" title="Undo">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-soft)]">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Mood</span>
            <div className="flex gap-1.5">
              {([1, 2, 3, 4, 5] as const).map((m, idx) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`w-8 h-8 rounded-lg text-base cursor-pointer ${
                    checkin?.mood === m ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]' : 'bg-[var(--bg-elevated)]'
                  }`}
                >
                  {['😫', '😕', '😐', '🙂', '😄'][idx]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[var(--text-muted)] shrink-0">
              Sleep: <strong className="font-mono-num text-[var(--text-primary)]">{checkin?.sleepHours || 7}h</strong>
            </span>
            <input
              type="range"
              min={4}
              max={10}
              step={0.5}
              value={checkin?.sleepHours || 7}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              className="flex-1 accent-[var(--accent)]"
            />
          </div>
        </section>
      </div>

      {/* SECTION 3: Manual Time Tracker + Distraction vs Study + Excel Export + Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 paper-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif-heading text-xl font-semibold">Time Tracker & Distraction Log</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Manual tracking only • Study ({studyTotalMin}m) vs Reels/YouTube ({distractionTotalMin}m)
              </p>
            </div>
            <button
              onClick={() => exportTimeEntriesToExcel(timeEntries)}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Export to Excel
            </button>
          </div>

          <form onSubmit={handleManualAdd} className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-[var(--bg-elevated)]">
            <select
              value={trackingCat}
              onChange={(e) => setTrackingCat(e.target.value as TimeCategory)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] text-xs font-semibold"
            >
              {['Study', 'Work', 'Reels', 'YouTube', 'Movies', 'Break', 'Other'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {trackStart ? (
              <button
                type="button"
                onClick={handleStopTracking}
                className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer flex items-center gap-1"
              >
                <Square className="w-3.5 h-3.5" /> Stop Live
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTrackStart(Date.now())}
                className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5" /> Start Live
              </button>
            )}
            <input
              type="number"
              min={1}
              value={manualMin}
              onChange={(e) => setManualMin(e.target.value)}
              className="w-20 px-2.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] text-xs font-mono-num"
              placeholder="min"
            />
            <input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] text-xs"
              placeholder="Optional note..."
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[var(--text-primary)] text-[var(--bg-surface)] text-xs font-semibold cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="space-y-1.5 max-h-52 overflow-y-auto">
            {timeEntries.slice().reverse().map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-soft)] text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-num text-[var(--text-muted)]">{e.date}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                    {e.category}
                  </span>
                  <span className="truncate">{e.note || `${e.startTime}–${e.endTime}`}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-num font-semibold">{e.durationMin}m</span>
                  <button onClick={() => deleteTimeEntry(e.id)} className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Theme & Backup */}
        <section className="lg:col-span-4 paper-card p-5 space-y-4">
          <h3 className="font-serif-heading text-lg font-semibold">Theme & Data</h3>
          {settings && (
            <div className="space-y-2">
              <label className="block text-xs text-[var(--text-muted)] font-semibold">Theme Palette</label>
              <select
                value={settings.theme}
                onChange={(e) => updateSettings({ theme: e.target.value as ThemeId })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
              >
                <option value="meadow">Meadow (Warm Cream)</option>
                <option value="koi">Koi Pond</option>
                <option value="coral">Coral Reef</option>
                <option value="night">Night Sky</option>
                <option value="winter">Winter Village</option>
              </select>
            </div>
          )}
          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={async () => {
                const json = await exportJson();
                const blob = new Blob([json], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `komorebi-backup-${todayStr()}.json`;
                a.click();
              }}
              className="w-full py-2.5 rounded-xl bg-[var(--bg-elevated)] text-xs font-semibold cursor-pointer"
            >
              Export JSON Backup
            </button>
            <button
              onClick={() => {
                if (confirm('Clear sample tasks, notes & time entries?')) clearSampleData();
              }}
              className="w-full py-2.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer"
            >
              Clear Sample Data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
