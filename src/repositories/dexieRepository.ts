import { db } from './dexieDb';
import type { IPlannerRepository } from './interfaces';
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
import {
  createInitialCheckin,
  createInitialGamification,
  createInitialHabits,
  createInitialRoadmap,
  createInitialSettings,
  createInitialStickyNotes,
  createInitialStudyLog,
  createInitialTasks,
  createInitialTimeEntries,
  todayStr,
} from '../domain/seedData';

export class DexiePlannerRepository implements IPlannerRepository {
  async initializeIfEmpty(): Promise<void> {
    const existing = await db.settings.get('singleton');
    if (existing) return;

    await db.transaction(
      'rw',
      [
        db.settings,
        db.gamification,
        db.roadmapModules,
        db.tasks,
        db.habits,
        db.stickyNotes,
        db.timeEntries,
        db.studyLogs,
        db.dailyCheckins,
      ],
      async () => {
        await db.settings.put(createInitialSettings());
        await db.gamification.put(createInitialGamification());
        await db.roadmapModules.bulkPut(createInitialRoadmap());
        await db.tasks.bulkPut(createInitialTasks());
        await db.habits.bulkPut(createInitialHabits());
        await db.stickyNotes.bulkPut(createInitialStickyNotes());
        await db.timeEntries.bulkPut(createInitialTimeEntries());
        await db.studyLogs.put(createInitialStudyLog());
        await db.dailyCheckins.put(createInitialCheckin());
      }
    );
  }

  async clearSampleData(): Promise<void> {
    await db.tasks.clear();
    await db.stickyNotes.clear();
    await db.timeEntries.clear();
    const s = await this.getSettings();
    await this.updateSettings({ ...s, sampleDataActive: false });
  }

  async resetAllData(): Promise<void> {
    await db.delete();
    await db.open();
    await this.initializeIfEmpty();
  }

  async exportAllJson(): Promise<string> {
    const payload = {
      settings: await db.settings.toArray(),
      gamification: await db.gamification.toArray(),
      tasks: await db.tasks.toArray(),
      habits: await db.habits.toArray(),
      habitLogs: await db.habitLogs.toArray(),
      stickyNotes: await db.stickyNotes.toArray(),
      timeEntries: await db.timeEntries.toArray(),
      urgeLogs: await db.urgeLogs.toArray(),
      roadmapModules: await db.roadmapModules.toArray(),
      studyLogs: await db.studyLogs.toArray(),
      revisions: await db.revisions.toArray(),
      englishTags: await db.englishTags.toArray(),
      dailyCheckins: await db.dailyCheckins.toArray(),
    };
    return JSON.stringify(payload, null, 2);
  }

  async importAllJson(rawJson: string): Promise<void> {
    const data = JSON.parse(rawJson);
    await db.transaction(
      'rw',
      [
        db.settings,
        db.gamification,
        db.tasks,
        db.habits,
        db.habitLogs,
        db.stickyNotes,
        db.timeEntries,
        db.urgeLogs,
        db.roadmapModules,
        db.studyLogs,
        db.revisions,
        db.englishTags,
        db.dailyCheckins,
      ],
      async () => {
        if (data.settings?.length) await db.settings.bulkPut(data.settings);
        if (data.gamification?.length) await db.gamification.bulkPut(data.gamification);
        if (data.tasks) { await db.tasks.clear(); await db.tasks.bulkPut(data.tasks); }
        if (data.habits) { await db.habits.clear(); await db.habits.bulkPut(data.habits); }
        if (data.habitLogs) { await db.habitLogs.clear(); await db.habitLogs.bulkPut(data.habitLogs); }
        if (data.stickyNotes) { await db.stickyNotes.clear(); await db.stickyNotes.bulkPut(data.stickyNotes); }
        if (data.timeEntries) { await db.timeEntries.clear(); await db.timeEntries.bulkPut(data.timeEntries); }
        if (data.urgeLogs) { await db.urgeLogs.clear(); await db.urgeLogs.bulkPut(data.urgeLogs); }
        if (data.roadmapModules) { await db.roadmapModules.clear(); await db.roadmapModules.bulkPut(data.roadmapModules); }
        if (data.studyLogs) { await db.studyLogs.clear(); await db.studyLogs.bulkPut(data.studyLogs); }
        if (data.revisions) { await db.revisions.clear(); await db.revisions.bulkPut(data.revisions); }
        if (data.englishTags) { await db.englishTags.clear(); await db.englishTags.bulkPut(data.englishTags); }
        if (data.dailyCheckins) { await db.dailyCheckins.clear(); await db.dailyCheckins.bulkPut(data.dailyCheckins); }
      }
    );
  }

  async getSettings(): Promise<AppSettings> {
    return (await db.settings.get('singleton')) || createInitialSettings();
  }

  async updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.getSettings();
    const next: AppSettings = { ...current, ...patch, id: 'singleton' };
    await db.settings.put(next);
    return next;
  }

  async getGamification(): Promise<GamificationState> {
    return (await db.gamification.get('singleton')) || createInitialGamification();
  }

  async addXp(amount: number): Promise<GamificationState> {
    const g = await this.getGamification();
    const xp = Math.max(0, g.xp + amount);
    const level = Math.floor(xp / 100) + 1;
    const next = { ...g, xp, level };
    await db.gamification.put(next);
    return next;
  }

  async listTasks(): Promise<Task[]> {
    return db.tasks.toArray();
  }

  async upsertTask(task: Task): Promise<void> {
    await db.tasks.put(task);
  }

  async deleteTask(id: string): Promise<void> {
    await db.tasks.delete(id);
  }

  async listHabits(): Promise<Habit[]> {
    return db.habits.orderBy('order').toArray();
  }

  async listHabitLogs(date: string): Promise<HabitLog[]> {
    return db.habitLogs.where('date').equals(date).toArray();
  }

  async toggleHabitForDate(habitId: string, date: string): Promise<void> {
    const id = `${habitId}_${date}`;
    const existing = await db.habitLogs.get(id);
    const habit = await db.habits.get(habitId);
    if (existing?.completed) {
      await db.habitLogs.put({ id, habitId, date, completed: false });
      if (habit) {
        await db.habits.put({ ...habit, streak: Math.max(0, habit.streak - 1) });
      }
    } else {
      await db.habitLogs.put({ id, habitId, date, completed: true });
      if (habit) {
        const nextStreak = habit.streak + 1;
        await db.habits.put({
          ...habit,
          streak: nextStreak,
          bestStreak: Math.max(habit.bestStreak, nextStreak),
        });
      }
      await this.addXp(15);
    }
  }

  async listStickyNotes(): Promise<StickyNote[]> {
    return db.stickyNotes.toArray();
  }

  async upsertStickyNote(note: StickyNote): Promise<void> {
    await db.stickyNotes.put(note);
  }

  async deleteStickyNote(id: string): Promise<void> {
    await db.stickyNotes.delete(id);
  }

  async listTimeEntries(): Promise<TimeEntry[]> {
    return db.timeEntries.toArray();
  }

  async addTimeEntry(entry: TimeEntry): Promise<void> {
    await db.timeEntries.put(entry);
  }

  async deleteTimeEntry(id: string): Promise<void> {
    await db.timeEntries.delete(id);
  }

  async listUrgeLogs(): Promise<PhoneUrgeLog[]> {
    return db.urgeLogs.toArray();
  }

  async addUrgeLog(log: PhoneUrgeLog): Promise<void> {
    await db.urgeLogs.put(log);
  }

  async listRoadmapModules(): Promise<RoadmapModule[]> {
    return db.roadmapModules.orderBy('order').toArray();
  }

  async upsertRoadmapModule(mod: RoadmapModule): Promise<void> {
    await db.roadmapModules.put(mod);
  }

  async getStudyLog(date: string): Promise<DailyStudyLog | undefined> {
    return db.studyLogs.get(date);
  }

  async upsertStudyLog(log: DailyStudyLog): Promise<void> {
    await db.studyLogs.put(log);
  }

  async listRevisions(): Promise<RevisionReminder[]> {
    return db.revisions.toArray();
  }

  async upsertRevision(rev: RevisionReminder): Promise<void> {
    await db.revisions.put(rev);
  }

  async getEnglishTag(date: string): Promise<EnglishTagLog | undefined> {
    return db.englishTags.get(date);
  }

  async upsertEnglishTag(log: EnglishTagLog): Promise<void> {
    await db.englishTags.put(log);
  }

  async getDailyCheckin(date: string): Promise<DailyCheckin> {
    const existing = await db.dailyCheckins.get(date);
    if (existing) return existing;
    return {
      date: date || todayStr(),
      waterMl: 0,
      waterHistoryMl: [],
      sleepHours: 7,
    };
  }

  async upsertDailyCheckin(checkin: DailyCheckin): Promise<void> {
    await db.dailyCheckins.put(checkin);
  }

  async listJournalEntries(): Promise<JournalEntry[]> { return []; }
  async upsertJournalEntry(_entry: JournalEntry): Promise<void> {}
  async deleteJournalEntry(_id: string): Promise<void> {}
  async listGoals(): Promise<Goal[]> { return []; }
  async upsertGoal(_goal: Goal): Promise<void> {}
  async deleteGoal(_id: string): Promise<void> {}
  async listBooks(): Promise<Book[]> { return []; }
  async upsertBook(_book: Book): Promise<void> {}
  async deleteBook(_id: string): Promise<void> {}
}
