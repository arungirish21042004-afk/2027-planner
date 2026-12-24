import React, { useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppDataStore } from '../../store/useAppDataStore';
import type { StickyColor, StickyNote } from '../../domain/models';

const COLORS: { id: StickyColor; label: string; bg: string; dot: string }[] = [
  { id: 'butter', label: 'Yellow', bg: 'bg-[#FFF3B0] text-[#3B3317]', dot: 'bg-[#F5D042]' },
  { id: 'sage', label: 'Green', bg: 'bg-[#DCEFD8] text-[#1E3A24]', dot: 'bg-[#7BB686]' },
  { id: 'sky', label: 'Blue', bg: 'bg-[#D9ECFA] text-[#1B354B]', dot: 'bg-[#73B5E8]' },
  { id: 'blush', label: 'Pink', bg: 'bg-[#FADCE0] text-[#4A1F28]', dot: 'bg-[#E88A98]' },
];

export const PinboardView: React.FC = () => {
  const { stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote, selectedDate } =
    useAppDataStore();

  const [filterColor, setFilterColor] = useState<StickyColor | 'all'>('all');
  const [search, setSearch] = useState('');
  const [newText, setNewText] = useState('');
  const [newColor, setNewColor] = useState<StickyColor>('butter');

  const visible = stickyNotes.filter((n) => {
    const matchColor = filterColor === 'all' || n.color === filterColor;
    const matchSearch = !search.trim() || n.text.toLowerCase().includes(search.toLowerCase());
    return matchColor && matchSearch;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    await addStickyNote(newText, newColor, selectedDate);
    setNewText('');
  };

  const getBg = (c: StickyColor) => COLORS.find((x) => x.id === c)?.bg || COLORS[0].bg;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-heading text-2xl font-semibold">Pinboard</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Drag sticky notes to arrange • Click text to edit • Pinned notes appear on your Calendar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-soft)] text-xs"
            />
          </div>
          <div className="flex items-center gap-1 bg-[var(--bg-surface)] border border-[var(--border-soft)] rounded-xl p-1">
            <button
              onClick={() => setFilterColor('all')}
              className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${
                filterColor === 'all' ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold' : ''
              }`}
            >
              All
            </button>
            {COLORS.map((c) => (
              <button
                key={c.id}
                onClick={() => setFilterColor(c.id)}
                title={c.label}
                className={`w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer ${
                  filterColor === c.id ? 'ring-2 ring-[var(--accent)]' : ''
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${c.dot}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Note Bar */}
      <form onSubmit={handleAdd} className="paper-card p-3 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Write a sticky note (e.g. Revise HTML Semantic Tags)..."
          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
        />
        <div className="flex items-center gap-1.5">
          {COLORS.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => setNewColor(c.id)}
              className={`w-7 h-7 rounded-full ${c.dot} cursor-pointer ${
                newColor === c.id ? 'ring-2 ring-offset-2 ring-[var(--accent)]' : ''
              }`}
            />
          ))}
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Pin Note
        </button>
      </form>

      {/* Cork Board Surface */}
      <div
        className="rounded-3xl border-8 border-[#8B5E3C] shadow-inner p-5 min-h-[460px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 content-start"
        style={{
          backgroundColor: '#C89B6E',
          backgroundImage:
            'radial-gradient(rgba(90, 55, 25, 0.16) 1px, transparent 0), radial-gradient(rgba(255, 235, 200, 0.18) 1px, transparent 0)',
          backgroundSize: '18px 18px',
          backgroundPosition: '0 0, 9px 9px',
        }}
      >
        {visible.map((note: StickyNote, idx) => (
          <motion.div
            key={note.id}
            drag
            dragMomentum={false}
            whileHover={{ scale: 1.02 }}
            className={`p-4 rounded-xl shadow-lg border border-black/10 flex flex-col justify-between min-h-[165px] cursor-grab active:cursor-grabbing ${getBg(note.color)}`}
            style={{ transform: `rotate(${idx % 2 === 0 ? '-1deg' : '1.2deg'})` }}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#D64545] shadow-sm border border-black/20 inline-block" />
                <div className="flex items-center gap-1">
                  {note.pinnedDate && (
                    <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-black/10 flex items-center gap-0.5">
                      <Pin className="w-2.5 h-2.5" /> {note.pinnedDate.slice(5)}
                    </span>
                  )}
                  <button
                    onClick={() => deleteStickyNote(note.id)}
                    aria-label="Delete note"
                    className="p-1 opacity-55 hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                value={note.text}
                onChange={(e) => updateStickyNote({ ...note, text: e.target.value })}
                rows={4}
                className="w-full bg-transparent resize-none text-sm font-medium focus:outline-none leading-relaxed"
              />
            </div>
          </motion.div>
        ))}

        {visible.length === 0 && (
          <div className="col-span-full text-center py-16 text-white/90 font-medium">
            No sticky notes match your filter. Add one above!
          </div>
        )}
      </div>
    </div>
  );
};
