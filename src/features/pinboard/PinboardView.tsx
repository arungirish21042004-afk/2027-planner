import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppDataStore } from '../../store/useAppDataStore';
import type { StickyColor } from '../../domain/models';

const STICKY_CLASS: Record<StickyColor, string> = {
  butter: 'sticky-yellow',
  sage: 'sticky-mint',
  sky: 'sticky-blue',
  blush: 'sticky-pink',
  cream: 'sticky-peach',
};

const FILTERS: { id: StickyColor | 'all'; dot?: string }[] = [
  { id: 'all' },
  { id: 'butter', dot: '#FFF099' },
  { id: 'sage', dot: '#C9F2D0' },
  { id: 'sky', dot: '#C9E7FF' },
  { id: 'blush', dot: '#FFD6DF' },
  { id: 'cream', dot: '#FFD9BC' },
];

export const PinboardView: React.FC<{ searchQuery?: string }> = ({ searchQuery = '' }) => {
  const { stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote, selectedDate } =
    useAppDataStore();
  const [filter, setFilter] = useState<StickyColor | 'all'>('all');
  const [newText, setNewText] = useState('');
  const [newColor, setNewColor] = useState<StickyColor>('butter');

  const q = searchQuery.trim().toLowerCase();
  const visible = stickyNotes.filter((n) => {
    const okColor = filter === 'all' || n.color === filter;
    const okSearch = !q || n.text.toLowerCase().includes(q);
    return okColor && okSearch;
  });

  return (
    <div
      className="bg-[#D9C7AE] rounded-2xl p-5 sm:p-7 shadow-[var(--shadow-paper)] border-4 border-[#C2AD91] min-h-[540px]"
      style={{
        backgroundImage: 'radial-gradient(rgba(110,85,55,0.12) 1px, transparent 1px)',
        backgroundSize: '16px 16px',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#2F251A]">Pinboard</h2>
          <p className="text-sm text-[#5C4C39]">Drag sticky notes, click to edit, or filter by color</p>
        </div>

        <div className="flex items-center gap-1.5 bg-white/85 backdrop-blur px-2.5 py-1.5 rounded-full shadow-sm">
          {FILTERS.map((f) =>
            f.id === 'all' ? (
              <button
                key="all"
                onClick={() => setFilter('all')}
                className={`text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                  filter === 'all' ? 'bg-[#1F1E1C] text-white' : 'text-[#5C4C39]'
                }`}
              >
                All
              </button>
            ) : (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`w-5 h-5 rounded-full border border-black/15 cursor-pointer ${
                  filter === f.id ? 'ring-2 ring-[#1F1E1C]' : ''
                }`}
                style={{ backgroundColor: f.dot }}
              />
            )
          )}
        </div>
      </div>

      {/* Quick Pin Form */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newText.trim()) return;
          await addStickyNote(newText, newColor, selectedDate);
          setNewText('');
        }}
        className="mb-6 flex flex-wrap items-center gap-2 bg-white/85 backdrop-blur p-2.5 rounded-2xl shadow-sm"
      >
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Write a sticky note..."
          className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-[#E6E0D6] text-sm outline-none"
        />
        <div className="flex items-center gap-1.5">
          {FILTERS.filter((f) => f.id !== 'all').map((f) => (
            <button
              type="button"
              key={f.id}
              onClick={() => setNewColor(f.id as StickyColor)}
              className={`w-6 h-6 rounded-full border border-black/15 cursor-pointer ${
                newColor === f.id ? 'ring-2 ring-[#1F1E1C]' : ''
              }`}
              style={{ backgroundColor: f.dot }}
            />
          ))}
        </div>
        <button
          type="submit"
          className="px-4 py-1.5 rounded-full bg-[#E8503A] hover:bg-[#D13F2A] text-white text-xs font-bold cursor-pointer"
        >
          + Pin Note
        </button>
      </form>

      {/* Cork Board Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {visible.map((n, i) => {
          const rot = ((i * 5) % 7) - 3;
          return (
            <motion.div
              key={n.id}
              drag
              dragMomentum={false}
              className={`sticky-note pinboard-card ${STICKY_CLASS[n.color] || 'sticky-yellow'} p-5 pt-7 min-h-[155px] flex flex-col justify-between cursor-grab active:cursor-grabbing`}
              style={{ transform: `rotate(${rot}deg)` }}
            >
              <div className="pushpin pushpin-lg" />
              <textarea
                value={n.text}
                onChange={(e) => updateStickyNote({ ...n, text: e.target.value })}
                rows={3}
                className="font-hand text-2xl font-bold leading-snug bg-transparent resize-none outline-none w-full"
              />
              <div className="flex items-center justify-between text-[11px] font-bold opacity-65 mt-2">
                <span>{n.pinnedDate || 'Unpinned'}</span>
                <button
                  onClick={() => deleteStickyNote(n.id)}
                  className="hover:text-[#E8503A] cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          );
        })}

        {visible.length === 0 && (
          <div className="col-span-full text-center py-12 text-[#5C4C39] font-medium">
            No sticky notes pinned for this filter.
          </div>
        )}
      </div>
    </div>
  );
};
