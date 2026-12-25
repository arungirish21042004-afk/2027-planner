import React, { useState } from 'react';
import { format } from 'date-fns';
import { useAppDataStore } from '../../store/useAppDataStore';
import type { StickyColor, StickyNote } from '../../domain/models';

const STICKY_CLASS: Record<StickyColor, string> = {
  butter: 'sticky-yellow',
  blush: 'sticky-pink',
  sage: 'sticky-mint',
  sky: 'sticky-blue',
  cream: 'sticky-peach',
};

const FILTERS: { id: StickyColor | 'all'; dot?: string; title?: string }[] = [
  { id: 'all' },
  { id: 'butter', dot: '#FFF099', title: 'Yellow' },
  { id: 'sage', dot: '#C9F2D0', title: 'Mint' },
  { id: 'sky', dot: '#C9E7FF', title: 'Sky Blue' },
  { id: 'blush', dot: '#FFD6DF', title: 'Blush Pink' },
  { id: 'cream', dot: '#FFD9BC', title: 'Peach' },
];

export const PinboardView: React.FC<{ searchQuery?: string }> = ({ searchQuery = '' }) => {
  const { stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote, selectedDate } =
    useAppDataStore();
  const [filter, setFilter] = useState<StickyColor | 'all'>('all');

  // Frosted glass modal state (matches reference!)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<StickyNote | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState<StickyColor>('butter');
  const [noteDate, setNoteDate] = useState(selectedDate);
  const [noteTime, setNoteTime] = useState(format(new Date(), 'HH:mm'));

  const q = searchQuery.trim().toLowerCase();
  const visible = stickyNotes.filter((n) => {
    const okColor = filter === 'all' || n.color === filter;
    const okSearch = !q || n.text.toLowerCase().includes(q);
    return okColor && okSearch;
  });

  const openEditor = (note: StickyNote | null) => {
    setEditingNote(note);
    if (note) {
      setNoteText(note.text);
      setNoteColor(note.color);
      setNoteDate(note.pinnedDate || selectedDate);
      setNoteTime(note.pinnedTime || format(new Date(note.updatedAt), 'HH:mm'));
    } else {
      setNoteText('');
      setNoteColor('butter');
      setNoteDate(selectedDate);
      setNoteTime(format(new Date(), 'HH:mm'));
    }
    setModalOpen(true);
  };

  const handleSave = async () => {
    const clean = noteText.trim();
    if (!clean) {
      setModalOpen(false);
      return;
    }
    if (editingNote) {
      await updateStickyNote({
        ...editingNote,
        text: clean,
        color: noteColor,
        pinnedDate: noteDate,
        pinnedTime: noteTime,
      });
    } else {
      await addStickyNote(clean, noteColor, noteDate, noteTime);
    }
    setModalOpen(false);
  };

  const handleDelete = async () => {
    if (editingNote) {
      await deleteStickyNote(editingNote.id);
    }
    setModalOpen(false);
  };

  return (
    <>
      <div
        className="bg-[#D9C7AE] rounded-2xl p-5 sm:p-7 shadow-[var(--shadow-paper)] border-4 border-[#C2AD91] min-h-[540px]"
        style={{
          backgroundImage: 'radial-gradient(rgba(110,85,55,0.12) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#2F251A]">Pinboard</h2>
            <p className="text-sm text-[#5C4C39]">
              All sticky notes pinned in{' '}
              <span className="font-semibold">{format(new Date(), 'MMMM yyyy')}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white/80 backdrop-blur px-2.5 py-1.5 rounded-full shadow-sm">
            {FILTERS.map((f) =>
              f.id === 'all' ? (
                <button
                  key="all"
                  onClick={() => setFilter('all')}
                  className={`text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition ${
                    filter === 'all' ? 'bg-[#1F1E1C] text-white' : 'text-[#5C4C39] hover:text-[#1F1E1C]'
                  }`}
                >
                  All
                </button>
              ) : (
                <button
                  key={f.id}
                  title={f.title}
                  onClick={() => setFilter(f.id)}
                  className={`w-5 h-5 rounded-full border border-black/15 cursor-pointer transition ${
                    filter === f.id ? 'ring-2 ring-[#1F1E1C]' : ''
                  }`}
                  style={{ backgroundColor: f.dot }}
                />
              )
            )}
          </div>
        </div>

        {/* Clean Reference Grid of Tilted Pinned Sticky Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {visible.map((n, i) => {
            const rot = ((i * 5) % 7) - 3;
            const dateLabel = n.pinnedDate
              ? format(new Date(`${n.pinnedDate}T00:00:00`), 'MMM d')
              : 'Pinned';
            return (
              <div
                key={n.id}
                onClick={() => openEditor(n)}
                className={`sticky-note pinboard-card ${STICKY_CLASS[n.color] || 'sticky-yellow'} p-5 pt-7 min-h-[140px] flex flex-col justify-between cursor-pointer`}
                style={{ transform: `rotate(${rot}deg)` }}
              >
                <div className="pushpin pushpin-lg" />
                <div className="font-hand text-2xl font-bold leading-snug whitespace-pre-line">
                  {n.text}
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold opacity-65 mt-3">
                  <span>{dateLabel}</span>
                  <span>{n.pinnedTime || format(new Date(n.updatedAt), 'HH:mm')}</span>
                </div>
              </div>
            );
          })}

          {visible.length === 0 && (
            <div className="col-span-full text-center py-12 text-[#5C4C39] font-medium">
              No sticky notes pinned for this filter.
            </div>
          )}
        </div>
      </div>

      {/* Frosted Glass Sticky Note Editor Modal */}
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
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              boxShadow: '0 32px 70px -18px rgba(30, 38, 48, 0.25), inset 0 1px 0 rgba(255,255,255,0.9)',
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-center p-6 sm:p-9 gap-6">
              <div className="md:col-span-5 flex flex-col items-start justify-center">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7C776E]">
                  {format(new Date(`${noteDate}T00:00:00`), 'MMMM yyyy')}
                </div>
                <div className="text-[84px] sm:text-[96px] font-extrabold text-[#1E3240] leading-none tracking-tight my-1">
                  {format(new Date(`${noteDate}T00:00:00`), 'd')}
                </div>
                <div className="text-2xl font-extrabold text-[#1E3240]">
                  {format(new Date(`${noteDate}T00:00:00`), 'EEEE')}
                </div>
                <div className="text-xs font-semibold text-[#7C776E] mt-2">
                  {stickyNotes.filter((n) => n.pinnedDate === noteDate).length} note(s) on this day
                </div>
              </div>

              <div className="md:col-span-7 flex items-center justify-center py-2">
                <div
                  className={`sticky-note ${STICKY_CLASS[noteColor]} w-full max-w-[270px] min-h-[220px] p-6 pt-8 flex flex-col justify-between`}
                  style={{
                    transform: 'rotate(-2deg)',
                    boxShadow: '0 22px 35px -12px rgba(45, 38, 22, 0.28), 0 4px 10px rgba(0,0,0,0.06)',
                  }}
                >
                  <div className="pushpin pushpin-lg" />
                  <textarea
                    rows={4}
                    autoFocus
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Write your note..."
                    className="font-hand text-[26px] font-bold bg-transparent outline-none resize-none w-full leading-snug placeholder:opacity-45"
                  />
                  <div className="flex items-center justify-between text-[11px] font-bold opacity-60 pt-2">
                    <span>{noteTime}</span>
                    <span>Komorebi note</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="modal-card inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-2.5 rounded-full border border-white/90"
            style={{
              background: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 14px 30px -10px rgba(30, 38, 48, 0.22)',
            }}
          >
            <div className="flex items-center gap-2 pr-2 border-r border-[#E8E2D8]">
              {FILTERS.filter((f) => f.id !== 'all').map((c) => (
                <button
                  key={c.id}
                  onClick={() => setNoteColor(c.id as StickyColor)}
                  className="w-6 h-6 rounded-full border-2 shadow-sm transition cursor-pointer"
                  style={{
                    backgroundColor: c.dot,
                    borderColor: noteColor === c.id ? '#1F1E1C' : 'transparent',
                    transform: noteColor === c.id ? 'scale(1.15)' : 'scale(1)',
                  }}
                />
              ))}
            </div>

            <input
              type="date"
              value={noteDate}
              onChange={(e) => setNoteDate(e.target.value)}
              className="px-2.5 py-1 rounded-full bg-[#F6F3EE] border border-[#E5DFD5] text-xs font-semibold text-[#3D3933] outline-none"
            />

            <input
              type="time"
              value={noteTime}
              onChange={(e) => setNoteTime(e.target.value)}
              className="px-2.5 py-1 rounded-full bg-[#F6F3EE] border border-[#E5DFD5] text-xs font-semibold text-[#3D3933] outline-none"
            />

            {editingNote && (
              <button
                onClick={handleDelete}
                className="w-8 h-8 rounded-full hover:bg-red-50 text-[#6E6960] hover:text-[#E8503A] flex items-center justify-center transition cursor-pointer"
                title="Delete note"
              >
                🗑
              </button>
            )}

            <button
              onClick={() => setModalOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] text-[#6E6960] flex items-center justify-center font-bold text-sm transition cursor-pointer"
              aria-label="Close"
            >
              ✕
            </button>

            <button
              onClick={handleSave}
              className="px-5 py-1.5 rounded-full bg-[#E8503A] hover:bg-[#D13F2A] text-white text-xs font-bold shadow-md shadow-[#E8503A]/30 transition cursor-pointer"
            >
              ✓ Save
            </button>
          </div>
        </div>
      )}
    </>
  );
};
