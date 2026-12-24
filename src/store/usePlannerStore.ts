import { create } from 'zustand';
import type { ScreenId, ThemeId, TimeOfDay, TimeOfDayOverride } from '../domain/models';

export function resolveTimeOfDay(override: TimeOfDayOverride, now = new Date()): TimeOfDay {
  if (override !== 'auto') return override;
  const hour = now.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function getGreeting(tod: TimeOfDay, name: string): string {
  switch (tod) {
    case 'morning':
      return `Good morning, ${name}`;
    case 'day':
      return `Good afternoon, ${name}`;
    case 'evening':
      return `Good evening, ${name}`;
    case 'night':
      return `Quiet night, ${name}`;
  }
}

interface PlannerUIState {
  activeScreen: ScreenId;
  theme: ThemeId;
  timeOfDayOverride: TimeOfDayOverride;
  reducedMotion: boolean;
  quickAddOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  bloomCount: number;
  setActiveScreen: (screen: ScreenId) => void;
  setTheme: (theme: ThemeId) => void;
  setTimeOfDayOverride: (override: TimeOfDayOverride) => void;
  setReducedMotion: (val: boolean) => void;
  setQuickAddOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (q: string) => void;
  triggerBloom: () => void;
}

export const usePlannerStore = create<PlannerUIState>((set) => ({
  activeScreen: 'today',
  theme: 'meadow',
  timeOfDayOverride: 'auto',
  reducedMotion: false,
  quickAddOpen: false,
  searchOpen: false,
  searchQuery: '',
  bloomCount: 2,
  setActiveScreen: (activeScreen) => set({ activeScreen }),
  setTheme: (theme) => set({ theme }),
  setTimeOfDayOverride: (timeOfDayOverride) => set({ timeOfDayOverride }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setQuickAddOpen: (quickAddOpen) => set({ quickAddOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  triggerBloom: () => set((s) => ({ bloomCount: Math.min(12, s.bloomCount + 1) })),
}));
