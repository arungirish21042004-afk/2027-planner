import React, { useRef, useState } from 'react';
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
import { SeasonalBanner } from '../../components/scene/SeasonalBanner';
import { useAppDataStore } from '../../store/useAppDataStore';
import type { StickyColor } from '../../domain/models';

const STICKY_CLASSES: Record<StickyColor, string> = {
  butter: 'sticky-yellow',
  blush: 'sticky-pink',
  sage: 'sticky-mint',
  sky: 'sticky-blue',
  cream: 'sticky-peach',
};

const COLOR_DOTS: { id: StickyColor; bg: string }[] = [
  { id: 'butter', bg: '#FFF099' },
  { id: 'blush', bg: '#FFD6DF' },
  { id: 'sage', bg: '#C9F2D0' },
  { id: 'sky', bg: '#C9E7FF' },
  { id: 'cream', bg: '#FFD9BC' },
];

function generateTearClipPath(seed: number) {
  const rand = (n: number) => ((n * 9301 + 49297 + seed * 131) % 233280) / 233280;
  const pts: string[] = [];
  for (let i = 0; i <= 28; i++) {
    pts.push(`${((i / 28) * 100).toFixed(2)}% ${(rand(i) * 1.6).toFixed(2)}%`);
  }
  pts.push('100% 100%', '0% 100%');
  return `polygon(${pts.join(', ')})`;
}

interface CalendarViewProps {
  searchQuery?: string;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ searchQuery = '' }) => {
  const {
    selectedDate,
    setSelectedDate,
    tasks,
    stickyNotes,
    addTask,
    toggleTask,
    addStickyNote,
    updateStickyNote,
    deleteStickyNote,
    focusRemainingSec,
    focusDurationMin,
    focusRunning,
    startFocus,
    pauseFocus,
    resetFocus,
  } = useAppDataStore();

  const [monthCursor, setMonthCursor] = useState(new Date());
  const [peelDir, setPeelDir] = useState<'next' | 'prev' | null>(null);
  const [sidebarInput, setSidebarInput] = useState('');

  // Frosted Glass Day Zoom Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState(selectedDate);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [modalNoteText, setModalNoteText] = useState('');
  const [modalNoteColor, setModalNoteColor] = useState<StickyColor>('butter');
  const [modalTime, setModalTime] = useState('09:00');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activePageRef = useRef<HTMLDivElement | null>(null);

  const monthStart = startOfMonth(monthCursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(endOfMonth(monthCursor), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const flipMonth = (delta: number) => {
    if (peelDir) return;
    if (stageRef.current && activePageRef.current) {
      const clone = activePageRef.current.cloneNode(true) as HTMLDivElement;
      clone.className = `calendar-page page-peel-overlay ${delta < 0 ? 'prev' : ''}`;
      clone.style.clipPath = generateTearClipPath(monthCursor.getMonth() + monthCursor.getFullYear());
      stageRef.current.appendChild(clone);
      setTimeout(() => clone.remove(), 780);
    }
    setPeelDir(delta > 0 ? 'next' : 'prev');
    setMonthCursor((c) => (delta > 0 ? addMonths(c, 1) : subMonths(c, 1)));
    setTimeout(() => setPeelDir(null), 780);
  };

  const openModalForDay = (dateKey: string, noteId: string | null = null) => {
    setModalDate(dateKey);
    setSelectedDate(dateKey);
    setEditingNoteId(noteId);
    if (noteId) {
      const found = stickyNotes.find((n) => n.id === noteId);
      if (found) {
        setModalNoteText(found.text);
        setModalNoteColor(found.color);
        setModalTime(found.pinnedTime || format(new Date(found.updatedAt), 'HH:mm'));
      }
    } else {
      setModalNoteText('');
      setModalNoteColor('butter');
      setModalTime(format(new Date(), 'HH:mm'));
    }
    setModalOpen(true);
  };

  const handleSaveModal = async () => {
    const clean = modalNoteText.trim();
    if (!clean) {
      setModalOpen(false);
      return;
    }
    if (editingNoteId) {
      const existing = stickyNotes.find((n) => n.id === editingNoteId);
      if (existing) {
        await updateStickyNote({
          ...existing,
          text: clean,
          color: modalNoteColor,
          pinnedDate: modalDate,
          pinnedTime: modalTime,
        });
      }
    } else {
      await addStickyNote(clean, modalNoteColor, modalDate, modalTime);
    }
    setModalOpen(false);
  };

  const handleDeleteModalNote = async () => {
    if (editingNoteId) {
      await deleteStickyNote(editingNoteId);
    }
    setModalOpen(false);
  };

  const selectedDayDate = new Date(`${selectedDate}T00:00:00`);
  const selectedDayTasks = tasks.filter((t) => t.date === selectedDate);
  const doneCount = selectedDayTasks.filter((t) => t.completed).length;

  const mins = String(Math.floor(focusRemainingSec / 60)).padStart(2, '0');
  const secs = String(focusRemainingSec % 60).padStart(2, '0');
  const timerFrac = 1 - focusRemainingSec / Math.max(1, focusDurationMin * 60);

  const q = searchQuery.trim().toLowerCase();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: SPIRAL-BOUND WALL CALENDAR */}
      <section className="lg:col-span-8 xl:col-span-9">
        {/* Metallic Twin-Wire Spiral Rings */}
        <div className="spiral-top-bar">
          {Array.from({ length: 16 }).map((_, idx) => (
            <div key={idx} className="spiral-ring">
              <div className="spiral-wires">
                <div className="spiral-wire-loop" />
                <div className="spiral-wire-loop" />
              </div>
              <div className="spiral-hole" />
            </div>
          ))}
        </div>

        <div ref={stageRef} className="calendar-stage">
          <div className="calendar-page-underlay-2" />
          <div className="calendar-page-underlay" />
          <div ref={activePageRef} className="calendar-page z-10">
            {/* Full-Width Seasonal Vector Art Banner */}
            <div className="cal-banner">
              <div className="cal-banner-bg">
                <SeasonalBanner monthIndex={monthCursor.getMonth()} />
              </div>
              <div className="cal-banner-content">
                <div>
                  <div className="text-sm font-bold tracking-widest text-[#4A5568] uppercase">
                    {format(monthCursor, 'yyyy')}
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1E3240] mt-0.5 drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                    {format(monthCursor, 'MMMM')}
                  </h1>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <div className="inline-flex items-center bg-white/85 backdrop-blur-sm rounded-full p-1 border border-[#1E3240]/10 shadow-sm">
                    <button
                      onClick={() => flipMonth(-1)}
                      aria-label="Previous month"
                      className="w-8 h-8 rounded-full hover:bg-white flex items-center justify-center text-[#1E3240] font-bold transition cursor-pointer"
                    >
                      ‹
                    </button>
                    <button
                      onClick={() => {
                        const now = new Date();
                        setMonthCursor(now);
                        setSelectedDate(format(now, 'yyyy-MM-dd'));
                      }}
                      className="px-3.5 py-1 rounded-full text-xs font-bold text-[#1E3240] hover:bg-white transition cursor-pointer"
                    >
                      Today
                    </button>
                    <button
                      onClick={() => flipMonth(1)}
                      aria-label="Next month"
                      className="w-8 h-8 rounded-full hover:bg-white flex items-center justify-center text-[#1E3240] font-bold transition cursor-pointer"
                    >
                      ›
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 border-b border-[#ECE8E0] bg-[#FAF8F4]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div
                  key={d}
                  className="py-2.5 text-center text-[11px] font-bold uppercase tracking-wider text-[#8C867B]"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* 7-Column Calendar Grid */}
            <div className="grid grid-cols-7">
              {days.map((day) => {
                const key = format(day, 'yyyy-MM-dd');
                const otherMonth = !isSameMonth(day, monthCursor);
                const today = isToday(day);
                const selected = key === selectedDate;
                let dayNotes = stickyNotes.filter((n) => n.pinnedDate === key);
                const dayTasks = tasks.filter((t) => t.date === key);
                if (q) {
                  dayNotes = dayNotes.filter((n) => n.text.toLowerCase().includes(q));
                }

                return (
                  <div
                    key={key}
                    onClick={() => setSelectedDate(key)}
                    onDoubleClick={() => openModalForDay(key)}
                    className={`cal-cell ${otherMonth ? 'is-other-month' : ''} ${
                      selected && !today ? 'ring-2 ring-inset ring-[#E8503A]/40' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-bold ${
                          today ? 'today-ring' : otherMonth ? 'text-[#C2BCB2]' : 'text-[#3A3631]'
                        }`}
                      >
                        {format(day, 'd')}
                      </span>
                      {(dayNotes.length > 0 || dayTasks.length > 0) && !otherMonth && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openModalForDay(key);
                          }}
                          title="Pin note"
                          className="w-4 h-4 rounded-full hover:bg-[#EFEBE2] text-[10px] font-bold text-[#8C867B] flex items-center justify-center"
                        >
                          +
                        </button>
                      )}
                    </div>

                    {dayNotes.slice(0, 2).map((n, idx) => {
                      const rot = ((day.getDate() + idx * 3) % 5) - 2;
                      return (
                        <div
                          key={n.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            openModalForDay(key, n.id);
                          }}
                          className={`sticky-note ${STICKY_CLASSES[n.color] || 'sticky-yellow'} mt-1.5 text-center`}
                          style={{ transform: `rotate(${rot}deg)` }}
                        >
                          <div className="pushpin" />
                          <div className="font-hand text-sm sm:text-base font-bold leading-tight truncate">
                            {n.text.split('\n')[0]}
                          </div>
                        </div>
                      );
                    })}

                    {dayNotes.length === 0 &&
                      dayTasks.slice(0, 1).map((t) => (
                        <div
                          key={t.id}
                          className={`mt-1 text-[10px] px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#ECE8E0] truncate ${
                            t.completed ? 'line-through opacity-55' : 'text-[#3A3631]'
                          }`}
                        >
                          {t.title}
                        </div>
                      ))}

                    {dayNotes.length > 2 && (
                      <div className="mt-1 text-[10px] font-bold text-[#8C867B] text-center">
                        +{dayNotes.length - 2} more
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT SIDEBAR: DAILY AGENDA + FOCUS TIMER DIAL */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
        <div className="bg-white rounded-2xl p-5 shadow-[var(--shadow-card)] border border-[#ECE8E0]">
          <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#ECE8E0]">
            <div className="flex items-center gap-3">
              <div className="text-4xl font-extrabold text-[#E8503A] leading-none">
                {format(selectedDayDate, 'd')}
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#1F1E1C] leading-tight">
                  {isToday(selectedDayDate) ? 'Today' : format(selectedDayDate, 'EEEE')}
                </div>
                <div className="text-xs font-medium text-[#8C867B]">
                  {format(selectedDayDate, 'EEEE · MMMM')}
                </div>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F4F1EC] text-[#6E6960] whitespace-nowrap">
              {doneCount} of {selectedDayTasks.length} done
            </span>
          </div>

          <div className="py-3 space-y-1 max-h-[280px] overflow-y-auto">
            {selectedDayTasks.map((t) => (
              <div key={t.id} className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#FAF7F2] transition">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTask(t.id)}
                  className="mt-1 w-4 h-4 accent-[#E8503A] cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-sm font-semibold truncate ${
                      t.completed ? 'line-through text-[#A5A096]' : 'text-[#1F1E1C]'
                    }`}
                  >
                    {t.title}
                  </div>
                  <div className="text-[11px] font-medium text-[#8C867B]">
                    {t.time || 'All day'} · {t.category}
                  </div>
                </div>
              </div>
            ))}
            {selectedDayTasks.length === 0 && (
              <div className="text-sm text-[#9C9589] text-center py-6">No tasks yet for this day.</div>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!sidebarInput.trim()) return;
              await addTask(sidebarInput, selectedDate);
              setSidebarInput('');
            }}
            className="pt-3 border-t border-[#ECE8E0] flex items-center gap-2"
          >
            <input
              type="text"
              value={sidebarInput}
              onChange={(e) => setSidebarInput(e.target.value)}
              placeholder="+ Add a task"
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-xs font-medium outline-none focus:border-[#E8503A]"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#1F1E1C] hover:bg-[#3A3732] text-white text-xs font-bold transition shrink-0 cursor-pointer"
            >
              Add
            </button>
          </form>
        </div>

        {/* Focus Timer Dial Card */}
        <div className="bg-white rounded-2xl p-5 shadow-[var(--shadow-card)] border border-[#ECE8E0] flex items-center justify-between gap-4">
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="27" fill="none" stroke="#EFEBE2" strokeWidth="5" />
              <circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                stroke="#E8503A"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="169.64"
                strokeDashoffset={(169.64 * timerFrac).toFixed(2)}
              />
            </svg>
            <button
              onClick={() => (focusRunning ? pauseFocus() : startFocus())}
              className="absolute w-9 h-9 rounded-full bg-[#1F1E1C] hover:bg-[#3A3732] text-white flex items-center justify-center shadow-sm transition cursor-pointer"
              title="Start / Pause timer"
            >
              {focusRunning ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6,4 20,12 6,20" />
                </svg>
              )}
            </button>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C867B]">Focus timer</div>
            <div className="text-2xl font-extrabold tabular-nums text-[#1F1E1C] leading-tight">
              {mins}:{secs}
            </div>
          </div>
          <button
            onClick={resetFocus}
            className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] text-[#7C776E] flex items-center justify-center transition cursor-pointer"
            title="Reset timer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </aside>

      {/* FROSTED GLASS DAY ZOOM MODAL */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 gap-4"
          style={{
            background: 'rgba(248, 245, 240, 0.35)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <div
            className="modal-card w-full max-w-[660px] rounded-[28px] border border-white/80 overflow-hidden"
            style={{
              background: 'rgba(255, 255, 255, 0.78)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              boxShadow: '0 32px 70px -18px rgba(30, 38, 48, 0.25), inset 0 1px 0 rgba(255,255,255,0.9)',
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-center p-6 sm:p-9 gap-6">
              <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
                <div className="text-sm font-bold text-[#4A5568]">
                  {format(new Date(`${modalDate}T00:00:00`), 'MMMM yyyy')}
                </div>
                <div className="text-[84px] sm:text-[100px] font-extrabold text-[#1E3240] leading-none tracking-tight my-1">
                  {format(new Date(`${modalDate}T00:00:00`), 'd')}
                </div>
                <div className="text-2xl font-extrabold text-[#1E3240]">
                  {format(new Date(`${modalDate}T00:00:00`), 'EEEE')}
                </div>
                <div className="text-xs font-semibold text-[#7C776E] mt-2">
                  {stickyNotes.filter((n) => n.pinnedDate === modalDate).length} pinned note(s)
                </div>
              </div>

              <div className="md:col-span-7 flex items-center justify-center py-2">
                <div
                  className={`sticky-note ${STICKY_CLASSES[modalNoteColor]} w-full max-w-[260px] min-h-[220px] p-6 pt-8 flex flex-col justify-between`}
                  style={{
                    transform: 'rotate(-2.5deg)',
                    boxShadow: '0 22px 35px -12px rgba(45, 38, 22, 0.28), 0 4px 10px rgba(0,0,0,0.06)',
                  }}
                >
                  <div className="pushpin pushpin-lg" />
                  <textarea
                    rows={4}
                    autoFocus
                    value={modalNoteText}
                    onChange={(e) => setModalNoteText(e.target.value)}
                    placeholder="Write your note..."
                    className="font-hand text-[28px] font-bold bg-transparent outline-none resize-none w-full leading-snug placeholder:opacity-45"
                  />
                  <div className="flex items-center justify-between text-[11px] font-bold opacity-55 pt-2">
                    <span>{modalTime}</span>
                    <span>Pinned</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Pill Toolbar */}
          <div
            className="modal-card inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-2.5 rounded-full border border-white/90"
            style={{
              background: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 14px 30px -10px rgba(30, 38, 48, 0.22)',
            }}
          >
            <div className="flex items-center gap-2 pr-2 border-r border-[#E8E2D8]">
              {COLOR_DOTS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setModalNoteColor(c.id)}
                  className="w-6 h-6 rounded-full border-2 shadow-sm transition cursor-pointer"
                  style={{
                    backgroundColor: c.bg,
                    borderColor: modalNoteColor === c.id ? '#1F1E1C' : 'transparent',
                    transform: modalNoteColor === c.id ? 'scale(1.15)' : 'scale(1)',
                  }}
                />
              ))}
            </div>

            <input
              type="time"
              value={modalTime}
              onChange={(e) => setModalTime(e.target.value)}
              className="px-2.5 py-1 rounded-full bg-[#F6F3EE] border border-[#E5DFD5] text-xs font-semibold text-[#3D3933] outline-none"
            />

            {editingNoteId && (
              <button
                onClick={handleDeleteModalNote}
                className="w-8 h-8 rounded-full hover:bg-red-50 text-[#6E6960] hover:text-[#E8503A] flex items-center justify-center transition cursor-pointer"
                title="Delete note"
              >
                🗑
              </button>
            )}

            <button
              onClick={() => setModalOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] text-[#6E6960] flex items-center justify-center font-bold text-sm transition cursor-pointer"
              aria-label="Close modal"
            >
              ✕
            </button>

            <button
              onClick={handleSaveModal}
              className="px-5 py-1.5 rounded-full bg-[#E8503A] hover:bg-[#D13F2A] text-white text-xs font-bold shadow-md shadow-[#E8503A]/30 transition cursor-pointer"
            >
              ✓ Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
