import Dexie, { type Table } from 'dexie';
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
  StickyNote,
  Task,
  TimeEntry,
} from '../domain/models';

export class KomorebiDB extends Dexie {
  settings!: Table<AppSettings, string>;
  gamification!: Table<GamificationState, string>;
  tasks!: Table<Task, string>;
  habits!: Table<Habit, string>;
  habitLogs!: Table<HabitLog, string>;
  stickyNotes!: Table<StickyNote, string>;
  timeEntries!: Table<TimeEntry, string>;
  urgeLogs!: Table<PhoneUrgeLog, string>;
  roadmapModules!: Table<RoadmapModule, string>;
  studyLogs!: Table<DailyStudyLog, string>;
  revisions!: Table<RevisionReminder, string>;
  englishTags!: Table<EnglishTagLog, string>;
  dailyCheckins!: Table<DailyCheckin, string>;

  constructor() {
    super('komorebi_planner_db_v1');
    this.version(1).stores({
      settings: 'id',
      gamification: 'id',
      tasks: 'id, date, completed, category',
      habits: 'id, order',
      habitLogs: 'id, habitId, date',
      stickyNotes: 'id, pinnedDate, color, linkedTaskId',
      timeEntries: 'id, date, category',
      urgeLogs: 'id, date',
      roadmapModules: 'id, order',
      studyLogs: 'date',
      revisions: 'id, dueDate, done',
      englishTags: 'date',
      dailyCheckins: 'date',
    });
  }
}

export const db = new KomorebiDB();
