import React, { useState } from 'react';
import { addDays, addWeeks, format, startOfWeek, subWeeks } from 'date-fns';
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAppDataStore } from '../../store/useAppDataStore';

export const WeekDiaryView: React.FC = () => {
  const { tasks, toggleTask, addTask } = useAppDataStore();
  const [weekAnchor, setWeekAnchor] = useState(new Date());
  const [quickInputs, setQuickInputs] = useState<Record<string, string>>({});

  const weekStart = startOfWeek(weekAnchor, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const leftDays = days.slice(0, 4); // Mon-Thu
  const rightDays = days.slice(4, 7); // Fri-Sun

  const weekKeys = new Set(days.map((d) => format(d, 'yyyy-MM-dd')));
  const weekTasks = tasks.filter((t) => weekKeys.has(t.date));
  const doneCount = weekTasks.filter((t) => t.completed).length;
  const pct = weekTasks.length ? Math.round((doneCount / weekTasks.length) * 100) : 0;

  const renderDayBlock = (day: Date) => {
    const key = format(day, 'yyyy-MM-dd');
    const dayTasks = tasks.filter((t) => t.date === key);
    const isSunday = day.getDay() === 0;

    return (
      <div key={key} className="pb-4 border-b border-[var(--border-soft)] last:border-b-0">
        <div className="flex items-baseline justify-between mb-2">
          <div className="flex items-baseline gap-2">
            <span className="font-serif-heading text-2xl font-bold text-[var(--text-primary)]">
              {format(day, 'd')}
            </span>
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              {format(day, 'EEEE')}
            </span>
            {isSunday && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                Revise & Rest
              </span>
            )}
          </div>
          <span className="text-xs font-mono-num text-[var(--text-muted)]">
            {dayTasks.filter((t) => t.completed).length}/{dayTasks.length}
          </span>
        </div>

        <div className="space-y-1.5">
          {dayTasks.map((t) => (
            <button
              key={t.id}
              onClick={() => toggleTask(t.id)}
              className="w-full flex items-center gap-2.5 text-left py-1 px-2 rounded-lg hover:bg-[var(--bg-elevated)] transition cursor-pointer"
            >
              <span
                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                  t.completed ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border-strong)] bg-white'
                }`}
              >
                {t.completed && <Check className="w-3 h-3" />}
              </span>
              <span className={`text-sm ${t.completed ? 'line-through opacity-50' : ''}`}>
                {t.title}
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const val = quickInputs[key] || '';
            if (!val.trim()) return;
            await addTask(val, key);
            setQuickInputs((p) => ({ ...p, [key]: '' }));
          }}
          className="mt-2 flex gap-1.5"
        >
          <input
            type="text"
            value={quickInputs[key] || ''}
            onChange={(e) => setQuickInputs((p) => ({ ...p, [key]: e.target.value }))}
            placeholder="Add to this day..."
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-soft)] text-xs"
          />
          <button
            type="submit"
            aria-label="Add"
            className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--accent)] hover:text-white text-xs cursor-pointer transition"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-heading text-2xl font-semibold">
            {format(weekStart, 'MMMM d')} – {format(addDays(weekStart, 6), 'd, yyyy')}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">Open paper diary view</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekAnchor(subWeeks(weekAnchor, 1))}
            className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setWeekAnchor(new Date())}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] text-xs font-semibold cursor-pointer"
          >
            This Week
          </button>
          <button
            onClick={() => setWeekAnchor(addWeeks(weekAnchor, 1))}
            className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Open Two-Page Spiral Diary */}
      <div className="paper-card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
        <div className="space-y-4">{leftDays.map(renderDayBlock)}</div>

        <div className="space-y-4 lg:border-l lg:border-dashed lg:border-[var(--border-strong)] lg:pl-8 flex flex-col justify-between">
          <div className="space-y-4">{rightDays.map(renderDayBlock)}</div>

          <div className="mt-6 p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-soft)]">
            <div className="flex items-center justify-between text-sm font-semibold mb-2">
              <span>Weekly Progress</span>
              <span className="font-mono-num text-[var(--accent)]">
                {doneCount}/{weekTasks.length} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
