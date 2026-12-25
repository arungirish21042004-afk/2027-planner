import { create } from 'zustand';
import { addDays, format } from 'date-fns';
import { plannerRepo } from '../repositories';
import { todayStr } from '../domain/seedData';
import type {
  AppSettings,
  DailyCheckin,
  DailyStudyLog,
  EnglishTagLog,
  GamificationState,
  Habit,
  HabitLog,
  PhoneUrgeLog,
  RevisionReminder,
  RoadmapModule,
  StickyColor,
  StickyNote,
  Task,
  TimeCategory,
  TimeEntry,
} from '../domain/models';

export type PinvaleTab = 'today' | 'calendar' | 'week' | 'pinboard' | 'focus' | 'study';

interface AppDataState {
  ready: boolean;
  activeTab: PinvaleTab;
  selectedDate: string;
  settings: AppSettings | null;
  gamification: GamificationState | null;
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLog[];
  stickyNotes: StickyNote[];
  timeEntries: TimeEntry[];
  urgeLogs: PhoneUrgeLog[];
  roadmap: RoadmapModule[];
  todayStudyLog: DailyStudyLog | null;
  revisions: RevisionReminder[];
  englishTag: EnglishTagLog | null;
  checkin: DailyCheckin | null;

  // Focus timer (timestamp-accurate!)
  focusDurationMin: number;
  focusRunning: boolean;
  focusEndTimestamp: number | null;
  focusRemainingSec: number;
  focusLinkedTaskId: string;

  setActiveTab: (tab: PinvaleTab) => void;
  setSelectedDate: (date: string) => void;
  bootstrap: () => Promise<void>;

  addTask: (title: string, date?: string, category?: TimeCategory, priority?: 'low' | 'medium' | 'high') => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  rescheduleMissedToTomorrow: (id: string) => Promise<void>;

  toggleHabit: (habitId: string) => Promise<void>;
  addWater: (ml: number) => Promise<void>;
  undoWater: () => Promise<void>;
  setMood: (mood: 1 | 2 | 3 | 4 | 5) => Promise<void>;
  setSleepHours: (hours: number) => Promise<void>;
  recordWakeResult: (onTime: boolean) => Promise<void>;

  toggleStudyPart: (part: 'notesDone' | 'codeTyped' | 'completeVideo') => Promise<void>;
  toggleLowEnergyMode: () => Promise<void>;
  updateModuleVideos: (id: string, totalVideos: number) => Promise<void>;
  toggleRevisionDone: (id: string) => Promise<void>;
  setEnglishStatus: (status: 'done' | 'skipped', note?: string) => Promise<void>;

  addStickyNote: (text: string, color: StickyColor, pinnedDate?: string, pinnedTime?: string) => Promise<void>;
  updateStickyNote: (note: StickyNote) => Promise<void>;
  deleteStickyNote: (id: string) => Promise<void>;

  addTimeEntry: (entry: Omit<TimeEntry, 'id'>) => Promise<void>;
  deleteTimeEntry: (id: string) => Promise<void>;
  logPhoneUrge: (waited60s: boolean, resisted: boolean) => Promise<void>;

  setFocusMinutes: (min: number) => void;
  startFocus: () => void;
  pauseFocus: () => void;
  resetFocus: () => void;
  tickFocus: () => Promise<void>;
  setFocusLinkedTaskId: (id: string) => void;

  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  exportJson: () => Promise<string>;
  clearSampleData: () => Promise<void>;
}

function shiftClock(hhmm: string, deltaMin: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = Math.max(0, h * 60 + m + deltaMin);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export const useAppDataStore = create<AppDataState>((set, get) => ({
  ready: false,
  activeTab: 'today',
  selectedDate: todayStr(),
  settings: null,
  gamification: null,
  tasks: [],
  habits: [],
  habitLogs: [],
  stickyNotes: [],
  timeEntries: [],
  urgeLogs: [],
  roadmap: [],
  todayStudyLog: null,
  revisions: [],
  englishTag: null,
  checkin: null,

  focusDurationMin: 25,
  focusRunning: false,
  focusEndTimestamp: null,
  focusRemainingSec: 25 * 60,
  focusLinkedTaskId: 'task-study-today',

  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),

  bootstrap: async () => {
    await plannerRepo.initializeIfEmpty();
    const today = todayStr();
    const [
      settings,
      gamification,
      tasks,
      habits,
      habitLogs,
      stickyNotes,
      timeEntries,
      urgeLogs,
      roadmap,
      todayStudyLog,
      revisions,
      englishTag,
      checkin,
    ] = await Promise.all([
      plannerRepo.getSettings(),
      plannerRepo.getGamification(),
      plannerRepo.listTasks(),
      plannerRepo.listHabits(),
      plannerRepo.listHabitLogs(today),
      plannerRepo.listStickyNotes(),
      plannerRepo.listTimeEntries(),
      plannerRepo.listUrgeLogs(),
      plannerRepo.listRoadmapModules(),
      plannerRepo.getStudyLog(today),
      plannerRepo.listRevisions(),
      plannerRepo.getEnglishTag(today),
      plannerRepo.getDailyCheckin(today),
    ]);

    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-tod', settings.timeOfDayOverride === 'auto' ? 'day' : settings.timeOfDayOverride);

    set({
      ready: true,
      settings,
      gamification,
      tasks,
      habits,
      habitLogs,
      stickyNotes,
      timeEntries,
      urgeLogs,
      roadmap,
      todayStudyLog: todayStudyLog || {
        date: today,
        moduleId: roadmap[0]?.id || 'mod-jan',
        videoNumber: roadmap[0]?.currentVideoNumber || 5,
        mode: 'full',
        notesDone: false,
        codeTyped: false,
      },
      revisions,
      englishTag: englishTag || null,
      checkin,
    });
  },

  addTask: async (title, date, category = 'Study', priority = 'medium') => {
    const clean = title.trim();
    if (!clean) return;
    const taskDate = date || get().selectedDate || todayStr();
    const task: Task = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: clean,
      notes: '',
      date: taskDate,
      priority,
      category,
      repeat: 'none',
      subtasks: [],
      completed: false,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    };
    await plannerRepo.upsertTask(task);
    const tasks = await plannerRepo.listTasks();
    set({ tasks });
  },

  toggleTask: async (id) => {
    const target = get().tasks.find((t) => t.id === id);
    if (!target) return;
    const updated = { ...target, completed: !target.completed };
    await plannerRepo.upsertTask(updated);
    if (updated.completed) {
      await plannerRepo.addXp(10);
    }
    const [tasks, gamification] = await Promise.all([
      plannerRepo.listTasks(),
      plannerRepo.getGamification(),
    ]);
    set({ tasks, gamification });
  },

  deleteTask: async (id) => {
    await plannerRepo.deleteTask(id);
    const tasks = await plannerRepo.listTasks();
    set({ tasks });
  },

  rescheduleMissedToTomorrow: async (id) => {
    const target = get().tasks.find((t) => t.id === id);
    if (!target) return;
    const nextDate = format(addDays(new Date(`${target.date}T00:00:00`), 1), 'yyyy-MM-dd');
    await plannerRepo.upsertTask({
      ...target,
      date: nextDate,
      rescheduledCount: target.rescheduledCount + 1,
    });
    const tasks = await plannerRepo.listTasks();
    set({ tasks });
  },

  toggleHabit: async (habitId) => {
    const today = todayStr();
    await plannerRepo.toggleHabitForDate(habitId, today);
    const [habits, habitLogs, gamification] = await Promise.all([
      plannerRepo.listHabits(),
      plannerRepo.listHabitLogs(today),
      plannerRepo.getGamification(),
    ]);
    set({ habits, habitLogs, gamification });
  },

  addWater: async (ml) => {
    const c = get().checkin || (await plannerRepo.getDailyCheckin(todayStr()));
    const next: DailyCheckin = {
      ...c,
      waterMl: c.waterMl + ml,
      waterHistoryMl: [...c.waterHistoryMl, ml],
    };
    await plannerRepo.upsertDailyCheckin(next);
    set({ checkin: next });
  },

  undoWater: async () => {
    const c = get().checkin;
    if (!c || c.waterHistoryMl.length === 0) return;
    const last = c.waterHistoryMl[c.waterHistoryMl.length - 1];
    const next: DailyCheckin = {
      ...c,
      waterMl: Math.max(0, c.waterMl - last),
      waterHistoryMl: c.waterHistoryMl.slice(0, -1),
    };
    await plannerRepo.upsertDailyCheckin(next);
    set({ checkin: next });
  },

  setMood: async (mood) => {
    const c = get().checkin || (await plannerRepo.getDailyCheckin(todayStr()));
    const next = { ...c, mood };
    await plannerRepo.upsertDailyCheckin(next);
    set({ checkin: next });
  },

  setSleepHours: async (sleepHours) => {
    const c = get().checkin || (await plannerRepo.getDailyCheckin(todayStr()));
    const next = { ...c, sleepHours };
    await plannerRepo.upsertDailyCheckin(next);
    set({ checkin: next });
  },

  recordWakeResult: async (onTime) => {
    const settings = get().settings;
    const c = get().checkin || (await plannerRepo.getDailyCheckin(todayStr()));
    if (!settings) return;
    const ladder = { ...settings.wakeLadder };
    if (onTime) {
      ladder.consecutiveSuccessDays += 1;
      if (ladder.consecutiveSuccessDays >= ladder.requiredDaysPerStep) {
        if (ladder.currentTargetWake > ladder.goalWake) {
          ladder.currentTargetWake = shiftClock(ladder.currentTargetWake, -ladder.stepMinutes);
          ladder.currentTargetLeave = shiftClock(ladder.currentTargetLeave, -ladder.stepMinutes);
        }
        ladder.consecutiveSuccessDays = 0;
      }
    } else {
      ladder.consecutiveSuccessDays = 0; // Stay on same step gently
    }
    const nextSettings = await plannerRepo.updateSettings({ wakeLadder: ladder });
    const nextCheckin = { ...c, onTimeWakeSuccess: onTime };
    await plannerRepo.upsertDailyCheckin(nextCheckin);
    set({ settings: nextSettings, checkin: nextCheckin });
  },

  toggleStudyPart: async (part) => {
    const log = get().todayStudyLog;
    const roadmap = get().roadmap;
    if (!log) return;
    const mod = roadmap.find((m) => m.id === log.moduleId);

    if (part === 'completeVideo' && mod) {
      const nextCompleted = Math.min(mod.totalVideos, mod.completedVideos + 1);
      const nextMod = {
        ...mod,
        completedVideos: nextCompleted,
        currentVideoNumber: Math.min(mod.totalVideos, mod.currentVideoNumber + 1),
      };
      await plannerRepo.upsertRoadmapModule(nextMod);

      // Schedule 1, 7, 30 day revision reminders automatically!
      const today = todayStr();
      const intervals: (1 | 7 | 30)[] = [1, 7, 30];
      for (const days of intervals) {
        await plannerRepo.upsertRevision({
          id: `rev-${mod.id}-v${log.videoNumber}-${days}`,
          topicTitle: `${mod.title} — Video #${log.videoNumber}`,
          moduleId: mod.id,
          learnedDate: today,
          intervalDays: days,
          dueDate: format(addDays(new Date(), days), 'yyyy-MM-dd'),
          done: false,
        });
      }
      await plannerRepo.addXp(25);
      const [nextRoadmap, revisions, gamification] = await Promise.all([
        plannerRepo.listRoadmapModules(),
        plannerRepo.listRevisions(),
        plannerRepo.getGamification(),
      ]);
      const nextLog = { ...log, videoNumber: nextMod.currentVideoNumber, completedAt: new Date().toISOString() };
      await plannerRepo.upsertStudyLog(nextLog);
      set({ roadmap: nextRoadmap, revisions, gamification, todayStudyLog: nextLog });
      return;
    }

    const nextLog: DailyStudyLog = {
      ...log,
      [part]: !log[part as 'notesDone' | 'codeTyped'],
    };
    await plannerRepo.upsertStudyLog(nextLog);
    set({ todayStudyLog: nextLog });
  },

  toggleLowEnergyMode: async () => {
    const log = get().todayStudyLog;
    if (!log) return;
    const nextLog: DailyStudyLog = {
      ...log,
      mode: log.mode === 'full' ? 'low-energy' : 'full',
    };
    await plannerRepo.upsertStudyLog(nextLog);
    set({ todayStudyLog: nextLog });
  },

  updateModuleVideos: async (id, totalVideos) => {
    const mod = get().roadmap.find((m) => m.id === id);
    if (!mod) return;
    await plannerRepo.upsertRoadmapModule({ ...mod, totalVideos: Math.max(1, totalVideos) });
    const roadmap = await plannerRepo.listRoadmapModules();
    set({ roadmap });
  },

  toggleRevisionDone: async (id) => {
    const rev = get().revisions.find((r) => r.id === id);
    if (!rev) return;
    await plannerRepo.upsertRevision({ ...rev, done: !rev.done });
    const revisions = await plannerRepo.listRevisions();
    set({ revisions });
  },

  setEnglishStatus: async (status, note) => {
    const entry: EnglishTagLog = { date: todayStr(), status, note };
    await plannerRepo.upsertEnglishTag(entry);
    set({ englishTag: entry });
  },

  addStickyNote: async (text, color, pinnedDate, pinnedTime) => {
    const clean = text.trim();
    if (!clean) return;
    const existing = get().stickyNotes;
    const nowTime = format(new Date(), 'HH:mm');
    const note: StickyNote = {
      id: `note-${Date.now()}`,
      text: clean,
      color,
      x: 36 + ((existing.length * 42) % 420),
      y: 36 + ((existing.length * 36) % 220),
      pinnedDate,
      pinnedTime: pinnedTime || nowTime,
      updatedAt: new Date().toISOString(),
    };
    await plannerRepo.upsertStickyNote(note);
    const stickyNotes = await plannerRepo.listStickyNotes();
    set({ stickyNotes });
  },

  updateStickyNote: async (note) => {
    await plannerRepo.upsertStickyNote({ ...note, updatedAt: new Date().toISOString() });
    const stickyNotes = await plannerRepo.listStickyNotes();
    set({ stickyNotes });
  },

  deleteStickyNote: async (id) => {
    await plannerRepo.deleteStickyNote(id);
    const stickyNotes = await plannerRepo.listStickyNotes();
    set({ stickyNotes });
  },

  addTimeEntry: async (entry) => {
    const item: TimeEntry = { ...entry, id: `te-${Date.now()}` };
    await plannerRepo.addTimeEntry(item);
    const timeEntries = await plannerRepo.listTimeEntries();
    set({ timeEntries });
  },

  deleteTimeEntry: async (id) => {
    await plannerRepo.deleteTimeEntry(id);
    const timeEntries = await plannerRepo.listTimeEntries();
    set({ timeEntries });
  },

  logPhoneUrge: async (waited60s, resisted) => {
    const log: PhoneUrgeLog = {
      id: `urge-${Date.now()}`,
      date: todayStr(),
      timestamp: new Date().toISOString(),
      waited60s,
      resisted,
    };
    await plannerRepo.addUrgeLog(log);
    const urgeLogs = await plannerRepo.listUrgeLogs();
    set({ urgeLogs });
  },

  setFocusMinutes: (min) => {
    const clamped = Math.max(1, Math.min(60, Math.round(min)));
    set({
      focusDurationMin: clamped,
      focusRunning: false,
      focusEndTimestamp: null,
      focusRemainingSec: clamped * 60,
    });
  },

  startFocus: () => {
    const { focusRemainingSec } = get();
    set({
      focusRunning: true,
      focusEndTimestamp: Date.now() + focusRemainingSec * 1000,
    });
  },

  pauseFocus: () => {
    const { focusEndTimestamp } = get();
    const rem = focusEndTimestamp ? Math.max(0, Math.ceil((focusEndTimestamp - Date.now()) / 1000)) : get().focusRemainingSec;
    set({
      focusRunning: false,
      focusEndTimestamp: null,
      focusRemainingSec: rem,
    });
  },

  resetFocus: () => {
    const min = get().focusDurationMin;
    set({
      focusRunning: false,
      focusEndTimestamp: null,
      focusRemainingSec: min * 60,
    });
  },

  tickFocus: async () => {
    const { focusRunning, focusEndTimestamp, focusDurationMin, focusLinkedTaskId, tasks } = get();
    if (!focusRunning || !focusEndTimestamp) return;
    const rem = Math.max(0, Math.ceil((focusEndTimestamp - Date.now()) / 1000));
    if (rem <= 0) {
      const now = new Date();
      const endHHMM = format(now, 'HH:mm');
      const startHHMM = format(new Date(now.getTime() - focusDurationMin * 60000), 'HH:mm');
      const linked = tasks.find((t) => t.id === focusLinkedTaskId);
      await get().addTimeEntry({
        date: todayStr(),
        startTime: startHHMM,
        endTime: endHHMM,
        durationMin: focusDurationMin,
        category: linked?.category || 'Study',
        note: linked ? linked.title : 'Focus Dial session',
        source: 'focus-dial',
      });
      await plannerRepo.addXp(20);
      const gamification = await plannerRepo.getGamification();
      set({
        focusRunning: false,
        focusEndTimestamp: null,
        focusRemainingSec: focusDurationMin * 60,
        gamification,
      });
    } else {
      set({ focusRemainingSec: rem });
    }
  },

  setFocusLinkedTaskId: (focusLinkedTaskId) => set({ focusLinkedTaskId }),

  updateSettings: async (patch) => {
    const next = await plannerRepo.updateSettings(patch);
    document.documentElement.setAttribute('data-theme', next.theme);
    document.documentElement.setAttribute('data-tod', next.timeOfDayOverride === 'auto' ? 'day' : next.timeOfDayOverride);
    set({ settings: next });
  },

  exportJson: () => plannerRepo.exportAllJson(),
  clearSampleData: async () => {
    await plannerRepo.clearSampleData();
    await get().bootstrap();
  },
}));
