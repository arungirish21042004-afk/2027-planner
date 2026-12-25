export type ThemeId = 'meadow' | 'koi' | 'coral' | 'night' | 'winter';
export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';
export type TimeOfDayOverride = 'auto' | TimeOfDay;

export type ScreenId =
  | 'today'
  | 'tasks'
  | 'calendar'
  | 'pinboard'
  | 'focus'
  | 'tracker'
  | 'journal'
  | 'rewards'
  | 'settings';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskRepeat = 'none' | 'daily' | 'weekly';
export type TimeCategory =
  | 'Work'
  | 'Study'
  | 'Reels'
  | 'YouTube'
  | 'Movies'
  | 'Break'
  | 'Other';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  durationMin?: number;
  priority: TaskPriority;
  category: TimeCategory;
  repeat: TaskRepeat;
  subtasks: Subtask[];
  completed: boolean;
  isAutoStudyTask?: boolean;
  rescheduledCount: number;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  streak: number;
  bestStreak: number;
  order: number;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
}

export type StickyColor = 'cream' | 'sage' | 'blush' | 'sky' | 'butter';

export interface StickyNote {
  id: string;
  text: string;
  color: StickyColor;
  x: number;
  y: number;
  pinnedDate?: string; // YYYY-MM-DD
  pinnedTime?: string; // HH:mm
  linkedTaskId?: string;
  updatedAt: string;
}

export interface TimeEntry {
  id: string;
  date: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  durationMin: number;
  category: TimeCategory;
  note?: string;
  source: 'manual' | 'focus-dial' | 'external-tracker';
}

export interface PhoneUrgeLog {
  id: string;
  date: string;
  timestamp: string;
  waited60s: boolean;
  resisted: boolean;
  triggerNote?: string;
}

export interface RoadmapModule {
  id: string;
  monthRange: string;
  title: string;
  totalVideos: number;
  completedVideos: number;
  currentVideoNumber: number;
  miniProjectDone: boolean;
  revisionWeekDone: boolean;
  order: number;
}

export interface DailyStudyLog {
  date: string;
  moduleId: string;
  videoNumber: number;
  mode: 'full' | 'low-energy';
  notesDone: boolean;
  codeTyped: boolean;
  completedAt?: string;
}

export interface RevisionReminder {
  id: string;
  topicTitle: string;
  moduleId: string;
  learnedDate: string;
  intervalDays: 1 | 7 | 30;
  dueDate: string;
  done: boolean;
}

export interface EnglishTagLog {
  date: string;
  status: 'done' | 'skipped';
  note?: string;
}

export interface DailyCheckin {
  date: string;
  waterMl: number;
  waterHistoryMl: number[];
  mood?: 1 | 2 | 3 | 4 | 5;
  sleepHours: number;
  actualWakeTime?: string;
  onTimeWakeSuccess?: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  mood: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  targetDate: string;
  milestones: GoalMilestone[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: 'reading' | 'completed' | 'queued';
}

export interface WakeLadderState {
  currentTargetWake: string; // "07:30"
  currentTargetLeave: string; // "08:30"
  goalWake: string; // "07:00"
  goalLeave: string; // "08:15"
  consecutiveSuccessDays: number;
  stepMinutes: number;
  requiredDaysPerStep: number;
}

export interface WorkdayBlock {
  id: string;
  start: string;
  end: string;
  label: string;
}

export interface AppSettings {
  id: 'singleton';
  userName: string;
  theme: ThemeId;
  timeOfDayOverride: TimeOfDayOverride;
  soundEnabled: boolean;
  reducedMotion: boolean;
  waterGoalMl: number;
  weeklyOffDays: number[]; // 0 = Sunday
  categories: TimeCategory[];
  wakeLadder: WakeLadderState;
  workdaySchedule: WorkdayBlock[];
  distractionLimits: {
    reelsDailyLimitMin: number;
    youtubeDailyLimitMin: number;
    weeklyShrinkMin: number;
  };
  sampleDataActive: boolean;
}

export interface GamificationState {
  id: 'singleton';
  xp: number;
  level: number;
  codingStreak: number;
  lastStudyDate?: string;
}
