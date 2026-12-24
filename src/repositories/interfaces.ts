import type {
  AppSettings,
  Book,
  DailyCheckin,
  DailyStudyLog,
  EnglishTagLog,
  GamificationState,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  PhoneUrgeLog,
  RevisionReminder,
  RoadmapModule,
  StickyNote,
  Task,
  TimeEntry,
} from '../domain/models';

export interface IPlannerRepository {
  initializeIfEmpty(): Promise<void>;
  clearSampleData(): Promise<void>;
  resetAllData(): Promise<void>;
  exportAllJson(): Promise<string>;
  importAllJson(rawJson: string): Promise<void>;

  getSettings(): Promise<AppSettings>;
  updateSettings(patch: Partial<AppSettings>): Promise<AppSettings>;

  getGamification(): Promise<GamificationState>;
  addXp(amount: number): Promise<GamificationState>;

  listTasks(): Promise<Task[]>;
  upsertTask(task: Task): Promise<void>;
  deleteTask(id: string): Promise<void>;

  listHabits(): Promise<Habit[]>;
  listHabitLogs(date: string): Promise<HabitLog[]>;
  toggleHabitForDate(habitId: string, date: string): Promise<void>;

  listStickyNotes(): Promise<StickyNote[]>;
  upsertStickyNote(note: StickyNote): Promise<void>;
  deleteStickyNote(id: string): Promise<void>;

  listTimeEntries(): Promise<TimeEntry[]>;
  addTimeEntry(entry: TimeEntry): Promise<void>;
  deleteTimeEntry(id: string): Promise<void>;

  listUrgeLogs(): Promise<PhoneUrgeLog[]>;
  addUrgeLog(log: PhoneUrgeLog): Promise<void>;

  listRoadmapModules(): Promise<RoadmapModule[]>;
  upsertRoadmapModule(mod: RoadmapModule): Promise<void>;

  getStudyLog(date: string): Promise<DailyStudyLog | undefined>;
  upsertStudyLog(log: DailyStudyLog): Promise<void>;

  listRevisions(): Promise<RevisionReminder[]>;
  upsertRevision(rev: RevisionReminder): Promise<void>;

  getEnglishTag(date: string): Promise<EnglishTagLog | undefined>;
  upsertEnglishTag(log: EnglishTagLog): Promise<void>;

  getDailyCheckin(date: string): Promise<DailyCheckin>;
  upsertDailyCheckin(checkin: DailyCheckin): Promise<void>;

  listJournalEntries(): Promise<JournalEntry[]>;
  upsertJournalEntry(entry: JournalEntry): Promise<void>;
  deleteJournalEntry(id: string): Promise<void>;

  listGoals(): Promise<Goal[]>;
  upsertGoal(goal: Goal): Promise<void>;
  deleteGoal(id: string): Promise<void>;

  listBooks(): Promise<Book[]>;
  upsertBook(book: Book): Promise<void>;
  deleteBook(id: string): Promise<void>;
}

/**
 * Interface stub for feeding entries from an external desktop activity tracker later.
 */
export interface ITrackerBridge {
  readonly bridgeName: string;
  isConnected(): Promise<boolean>;
  pullPendingEntries(): Promise<TimeEntry[]>;
}

/**
 * Interface stub for a future native Android app blocker.
 * The web app never claims to block other apps directly.
 */
export interface IDistractionBlockerBridge {
  readonly bridgeName: string;
  isNativeBlockerAvailable(): Promise<boolean>;
  syncDailyLimits(reelsMin: number, youtubeMin: number): Promise<void>;
}
