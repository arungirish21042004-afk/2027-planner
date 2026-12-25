import { addDays, format } from 'date-fns';
import type { StickyNote, Task } from '../../domain/models';
import { hasNoteForDateFromPet, logRawNotebookOutput } from './notebookBridge';

export const PLAYWRIGHT_BRIDGE_URL = 'http://127.0.0.1:8765';

export interface WeeklyPlanInput {
  moduleTitle: string;
  currentVideo: number;
  yesterdayMissed: boolean;
  wakeTarget: string;
  leaveTarget: string;
  lowEnergyDefault: boolean;
}

export interface WeeklyNoteItem {
  date: string; // YYYY-MM-DD
  stickyText: string;
  todoTitle: string;
  isSunday: boolean;
}

export interface WeeklyAutomationResponse {
  status: 'ok' | 'paused_auth' | 'paused_ui_changed' | 'paused_malformed' | 'bridge_offline' | 'error';
  message?: string;
  notes?: string[];
  rawText?: string;
}

export function buildWeeklyPrompt(input: WeeklyPlanInput): string {
  const retryLine = input.yesterdayMissed
    ? `IMPORTANT RETRY RULE: Arun missed yesterday's coding chunk. Day 1 MUST repeat ${input.moduleTitle} Video #${input.currentVideo} gently (NEVER stack 2 videos on one night).`
    : `Day 1 starts on ${input.moduleTitle} Video #${input.currentVideo}.`;

  return `Using Atomic Habits principles in this notebook, build a 7-day micro-chunked study schedule for Arun.
Context:
- Job: Graphic designer, 10:00 AM–6:30 PM + commute (Wake target: ${input.wakeTarget}, leave: ${input.leaveTarget}).
- Evening Coding Slot: 8:45–10:00 PM ONLY (no other subjects mixed in).
- Roadmap order: HTML -> CSS -> JavaScript -> React -> Core Java -> SQL -> Spring Boot -> Hibernate.
- ${retryLine}
- Chunk rule: Split into 1 video (or half video) + 5-line notes + typing code + short revision. Include a 20m low-energy fallback line.
- Day 7 (or Sunday): Week revision + 1 small coding practice + light plan + rest.
- Keep English separate (do not mix English into coding steps).

Output EXACTLY 7 blocks (one per day, Day 1 to Day 7). Each block MUST be wrapped in:
===STICKY_NOTE===
Day X: <short coding micro-task title>
- <tiny step 1: video/revision>
- <tiny step 2: 5-line notes + type code>
- Low-energy: 20m fallback
===END_STICKY_NOTE===`;
}

export function mapWeeklyBlocksToDays(
  blocks: string[],
  startDateStr: string
): WeeklyNoteItem[] {
  const baseDate = new Date(`${startDateStr}T00:00:00`);
  return blocks.slice(0, 7).map((rawBlock, idx) => {
    const target = addDays(baseDate, idx);
    const date = format(target, 'yyyy-MM-dd');
    const lines = rawBlock
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const firstLine = (lines[0] || `Coding Chunk Day ${idx + 1}`)
      .replace(/^day\s*\d+\s*[:\-–]\s*/i, '')
      .slice(0, 90);
    return {
      date,
      stickyText: lines.slice(0, 4).join('\n'),
      todoTitle: firstLine,
      isSunday: target.getDay() === 0,
    };
  });
}

export function parseWeeklyBlocksFromRaw(rawText: string): string[] {
  const matches = Array.from(
    rawText.matchAll(/===STICKY_NOTE===([\s\S]*?)===END_STICKY_NOTE===/gi)
  );
  const out = matches
    .map((m) =>
      m[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 5)
        .join('\n')
    )
    .filter(Boolean);
  if (out.length === 0 && rawText.trim()) {
    logRawNotebookOutput(rawText, 'weekly_malformed');
  }
  return out.slice(0, 7);
}

export async function runWeeklyPlaywrightBridge(
  notebookUrl: string,
  prompt: string,
  startDate: string,
  moduleTitle: string,
  currentVideo: number,
  yesterdayMissed: boolean
): Promise<WeeklyAutomationResponse> {
  try {
    const res = await fetch(`${PLAYWRIGHT_BRIDGE_URL}/run-weekly`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notebookUrl,
        prompt,
        startDate,
        module: moduleTitle,
        currentVideo,
        yesterdayMissed,
      }),
    });
    const data = (await res.json()) as WeeklyAutomationResponse;
    return data;
  } catch {
    return {
      status: 'bridge_offline',
      message: 'Local Playwright bridge (127.0.0.1:8765) is not running. Start automation/START_PET_BRIDGE.bat and try again.',
    };
  }
}

export function filterNonDuplicateWeeklyItems(
  items: WeeklyNoteItem[],
  stickyNotes: StickyNote[],
  tasks: Task[]
): { toCreate: WeeklyNoteItem[]; skippedCount: number } {
  const toCreate: WeeklyNoteItem[] = [];
  let skippedCount = 0;

  for (const item of items) {
    if (hasNoteForDateFromPet(stickyNotes, tasks, item.date, item.stickyText)) {
      skippedCount++;
    } else {
      toCreate.push(item);
    }
  }
  return { toCreate, skippedCount };
}
