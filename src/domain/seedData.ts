import { format, addDays } from 'date-fns';
import type {
  AppSettings,
  DailyCheckin,
  DailyStudyLog,
  GamificationState,
  Habit,
  RoadmapModule,
  StickyNote,
  Task,
  TimeEntry,
} from '../domain/models';

export const todayStr = () => format(new Date(), 'yyyy-MM-dd');

export function createInitialSettings(): AppSettings {
  return {
    id: 'singleton',
    userName: 'Arun',
    theme: 'meadow',
    timeOfDayOverride: 'day', // Warm cream paper default like Pinvale!
    soundEnabled: true,
    reducedMotion: false,
    waterGoalMl: 2500,
    weeklyOffDays: [0],
    categories: ['Study', 'Work', 'Reels', 'YouTube', 'Movies', 'Break', 'Other'],
    wakeLadder: {
      currentTargetWake: '07:30',
      currentTargetLeave: '08:30',
      goalWake: '07:00',
      goalLeave: '08:15',
      consecutiveSuccessDays: 2,
      stepMinutes: 5,
      requiredDaysPerStep: 5,
    },
    workdaySchedule: [
      { id: 'w1', start: '07:30', end: '08:30', label: 'Wake up, bath & get ready' },
      { id: 'w2', start: '08:30', end: '10:15', label: 'Travel: Pratap Nagar → Govindpuri' },
      { id: 'w3', start: '10:00', end: '18:30', label: 'Office work' },
      { id: 'w4', start: '18:30', end: '20:15', label: 'Metro & travel home' },
      { id: 'w5', start: '20:15', end: '20:45', label: 'Freshen up & dinner' },
      { id: 'w6', start: '20:45', end: '21:35', label: 'Coding video (45–50 min)' },
      { id: 'w7', start: '21:35', end: '22:00', label: 'Notes + type code from video' },
      { id: 'w8', start: '22:00', end: '23:00', label: 'Phone-free wind down & sleep' },
    ],
    distractionLimits: {
      reelsDailyLimitMin: 30,
      youtubeDailyLimitMin: 45,
      weeklyShrinkMin: 5,
    },
    sampleDataActive: true,
  };
}

export function createInitialGamification(): GamificationState {
  return {
    id: 'singleton',
    xp: 120,
    level: 2,
    codingStreak: 3,
    lastStudyDate: todayStr(),
  };
}

export function createInitialRoadmap(): RoadmapModule[] {
  return [
    { id: 'mod-jan', monthRange: 'January', title: 'HTML Foundations', totalVideos: 18, completedVideos: 4, currentVideoNumber: 5, miniProjectDone: false, revisionWeekDone: false, order: 1 },
    { id: 'mod-feb', monthRange: 'February', title: 'CSS & Responsive Design', totalVideos: 24, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 2 },
    { id: 'mod-mar', monthRange: 'Mar–Apr', title: 'JavaScript', totalVideos: 40, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 3 },
    { id: 'mod-may', monthRange: 'May–Jun', title: 'React', totalVideos: 36, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 4 },
    { id: 'mod-jul', monthRange: 'Jul–Aug', title: 'Core Java & OOP', totalVideos: 42, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 5 },
    { id: 'mod-sep', monthRange: 'September', title: 'SQL & Database Basics', totalVideos: 20, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 6 },
    { id: 'mod-oct', monthRange: 'Oct–Nov', title: 'Spring Boot, Hibernate & REST APIs', totalVideos: 45, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 7 },
    { id: 'mod-dec', monthRange: 'December', title: 'Final Full-Stack Project, Portfolio & Apply', totalVideos: 15, completedVideos: 0, currentVideoNumber: 1, miniProjectDone: false, revisionWeekDone: false, order: 8 },
  ];
}

export function createInitialTasks(): Task[] {
  const today = todayStr();
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const dayAfter = format(addDays(new Date(), 2), 'yyyy-MM-dd');
  const prev = format(addDays(new Date(), -1), 'yyyy-MM-dd');

  return [
    {
      id: 'task-study-today',
      title: 'HTML Video #5 + Notes & Type Code',
      notes: 'Evening coding block (20:45–22:00). Watch video, write 5+ lines of notes, type code.',
      date: today,
      time: '20:45',
      durationMin: 75,
      priority: 'high',
      category: 'Study',
      repeat: 'daily',
      subtasks: [
        { id: 's1', title: 'Watch HTML Video #5', done: false },
        { id: 's2', title: 'Write short notes', done: false },
        { id: 's3', title: 'Type code from video', done: false },
      ],
      completed: false,
      isAutoStudyTask: true,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-2',
      title: 'Be ready by 8:00 AM for Govindpuri metro',
      notes: 'Wake at 7:30, pack tiffin & charger.',
      date: today,
      time: '08:00',
      durationMin: 30,
      priority: 'medium',
      category: 'Work',
      repeat: 'daily',
      subtasks: [],
      completed: true,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      title: 'No phone after 10:00 PM',
      notes: 'Put phone on charging away from bed.',
      date: today,
      time: '22:00',
      durationMin: 60,
      priority: 'medium',
      category: 'Break',
      repeat: 'daily',
      subtasks: [],
      completed: false,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-4',
      title: 'HTML Video #6 + Semantic Tags Practice',
      notes: 'Next evening coding session.',
      date: tomorrow,
      time: '20:45',
      durationMin: 75,
      priority: 'high',
      category: 'Study',
      repeat: 'none',
      subtasks: [],
      completed: false,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-5',
      title: 'Sunday Weekly Revision & Mini Practice',
      notes: 'Revise all HTML tags learned this week.',
      date: dayAfter,
      time: '11:00',
      durationMin: 60,
      priority: 'medium',
      category: 'Study',
      repeat: 'weekly',
      subtasks: [],
      completed: false,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-prev',
      title: 'HTML Video #4 + Forms Practice',
      notes: 'Completed yesterday.',
      date: prev,
      time: '20:45',
      durationMin: 60,
      priority: 'high',
      category: 'Study',
      repeat: 'none',
      subtasks: [],
      completed: true,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createInitialHabits(): Habit[] {
  return [
    { id: 'hab-1', title: 'Wake on Ladder (7:30)', icon: '☀️', streak: 2, bestStreak: 4, order: 1 },
    { id: 'hab-2', title: 'Evening Coding Block', icon: '💻', streak: 3, bestStreak: 5, order: 2 },
    { id: 'hab-3', title: '2.5L Water', icon: '💧', streak: 2, bestStreak: 6, order: 3 },
    { id: 'hab-4', title: 'Phone-Free 22:00', icon: '🌙', streak: 1, bestStreak: 3, order: 4 },
  ];
}

export function createInitialStickyNotes(): StickyNote[] {
  const today = todayStr();
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  return [
    {
      id: 'note-1',
      text: 'Today Study: HTML Video #5\n45m video + 5 lines notes + type code',
      color: 'butter',
      x: 32,
      y: 28,
      pinnedDate: today,
      linkedTaskId: 'task-study-today',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'note-2',
      text: 'Wake Ladder: 07:30 -> 07:00\n5 good days = -5 min step!',
      color: 'sage',
      x: 270,
      y: 36,
      pinnedDate: today,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'note-3',
      text: 'Low-Energy Rule:\nTired? Do 20m video + 5 lines.\nStreak stays alive!',
      color: 'sky',
      x: 510,
      y: 32,
      pinnedDate: tomorrow,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'note-4',
      text: 'Reels / YouTube Limit:\nKeep under 30m today.',
      color: 'blush',
      x: 140,
      y: 225,
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function createInitialTimeEntries(): TimeEntry[] {
  const today = todayStr();
  const yest = format(addDays(new Date(), -1), 'yyyy-MM-dd');
  return [
    { id: 'te-1', date: yest, startTime: '20:45', endTime: '21:45', durationMin: 60, category: 'Study', note: 'HTML Video #4 + Forms', source: 'focus-dial' },
    { id: 'te-2', date: yest, startTime: '22:00', endTime: '22:25', durationMin: 25, category: 'YouTube', note: 'Tech video', source: 'manual' },
    { id: 'te-3', date: today, startTime: '10:00', endTime: '18:00', durationMin: 480, category: 'Work', note: 'Govindpuri office', source: 'manual' },
  ];
}

export function createInitialStudyLog(): DailyStudyLog {
  return {
    date: todayStr(),
    moduleId: 'mod-jan',
    videoNumber: 5,
    mode: 'full',
    notesDone: false,
    codeTyped: false,
  };
}

export function createInitialCheckin(): DailyCheckin {
  return {
    date: todayStr(),
    waterMl: 1000,
    waterHistoryMl: [250, 250, 500],
    mood: 4,
    sleepHours: 7,
  };
}
