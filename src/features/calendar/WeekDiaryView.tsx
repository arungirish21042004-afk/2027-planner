import React, { useState } from 'react';
import { addDays, addWeeks, format, isToday, startOfWeek, subWeeks } from 'date-fns';
import { useAppDataStore } from '../../store/useAppDataStore';

export const WeekDiaryView: React.FC = () => {
  const { tasks, toggleTask, addTask } = useAppDataStore();
  const [weekAnchor, setWeekAnchor] = useState(new Date());
  const [quickInputs, setQuickInputs] = useState<Record<string, string>>({});

  const weekStart = startOfWeek(weekAnchor, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const leftDays = days.slice(0, 4);
  const rightDays = days.slice(4, 7);

  const weekKeys = new Set(days.map((d) => format(d, 'yyyy-MM-dd')));
  const weekTasks = tasks.filter((t) => weekKeys.has(t.date));
  const doneCount = weekTasks.filter((t) => t.completed).length;
  const pct = weekTasks.length ? Math.round((doneCount / weekTasks.length) * 100) : 0;
  const circ = 2 * Math.PI * 22;
  const offset = circ * (1 - pct / 100);

  const renderDay = (day: Date) => {
    const key = format(day, 'yyyy-MM-dd');
    const dayTasks = tasks.filter((t) => t.date === key);
    const today = isToday(day);

    return (
      <div key={key} className="pb-2">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-baseline gap-2">
            <span className={`text-lg font-extrabold ${today ? 'today-ring' : 'text-[#1F1E1C]'}`}>
              {format(day, 'd')}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C867B]">
              {format(day, 'EEEE')}
            </span>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const val = quickInputs[key] || '';
              if (!val.trim()) return;
              await addTask(val, key);
              setQuickInputs((p) => ({ ...p, [key]: '' }));
            }}
            className="flex items-center gap-1"
          >
            <input
              type="text"
              value={quickInputs[key] || ''}
              onChange={(e) => setQuickInputs((p) => ({ ...p, [key]: e.target.value }))}
              placeholder="+ Add"
              className="w-24 sm:w-28 px-2 py-0.5 rounded-md bg-[#FAF8F4] border border-[#ECE8E0] text-[11px] outline-none focus:border-[#E8503A]"
            />
          </form>
        </div>

        <div className="ruled-row min-h-[56px]">
          {dayTasks.length > 0 ? (
            dayTasks.map((t) => (
              <div key={t.id} className="flex items-center gap-2.5 h-[28px] px-1">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTask(t.id)}
                  className="w-3.5 h-3.5 accent-[#E8503A] cursor-pointer shrink-0"
                />
                <span className="text-[11px] font-semibold text-[#8C867B] w-10 shrink-0">
                  {t.time || '—'}
                </span>
                <span
                  onClick={() => toggleTask(t.id)}
                  className={`font-hand text-xl font-bold cursor-pointer truncate ${
                    t.completed ? 'line-through text-[#A5A096]' : 'text-[#1F1E1C]'
                  }`}
                >
                  {t.title}
                </span>
              </div>
            ))
          ) : (
            <div className="h-[28px] px-1 text-xs text-[#B8B2A8] italic flex items-center">
              No tasks planned
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C]">
          {format(weekStart, 'MMMM d')} – {format(addDays(weekStart, 6), 'MMMM d, yyyy')}
        </h2>
        <div className="inline-flex items-center bg-white rounded-full p-1 border border-[#E6E0D6] shadow-sm">
          <button
            onClick={() => setWeekAnchor(subWeeks(weekAnchor, 1))}
            className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] font-bold cursor-pointer"
          >
            ‹
          </button>
          <button
            onClick={() => setWeekAnchor(new Date())}
            className="px-3 text-xs font-bold cursor-pointer"
          >
            This week
          </button>
          <button
            onClick={() => setWeekAnchor(addWeeks(weekAnchor, 1))}
            className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] font-bold cursor-pointer"
          >
            ›
          </button>
        </div>
      </div>

      {/* Open Spiral Notebook */}
      <div className="notebook-spread">
        <div className="p-5 sm:p-6 space-y-4">{leftDays.map(renderDay)}</div>

        <div className="notebook-spine">
          {Array.from({ length: 16 }).map((_, idx) => (
            <div key={idx} className="spine-unit">
              <div className="spine-hole" />
              <div className="spine-wires">
                <div className="spine-wire-loop" />
                <div className="spine-wire-loop" />
              </div>
              <div className="spine-hole" />
            </div>
          ))}
        </div>

        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">{rightDays.map(renderDay)}</div>

          <div className="mt-2 pt-4 border-t border-[#ECE8E0] flex items-center gap-4">
            <svg className="w-14 h-14 -rotate-90 shrink-0" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="22" fill="none" stroke="#EFEBE2" strokeWidth="6" />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="#E8503A"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circ.toFixed(2)}
                strokeDashoffset={offset.toFixed(2)}
              />
            </svg>
            <div>
              <div className="text-lg font-extrabold text-[#1F1E1C]">{pct}% Weekly progress</div>
              <div className="text-xs text-[#7C776E]">
                {doneCount} of {weekTasks.length} tasks complete
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
