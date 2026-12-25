import type { StickyNote, Task } from '../../domain/models';

export interface PetLocalConfig {
  notebookUrl: string;
  syncEnabled: false; // Disabled by default in v1 so offline work never breaks
  petName: string;
}

export interface PetLocalState {
  lastCheckedDate: string;
  yesterdayCompleted: 'unknown' | 'yes' | 'no';
  lastNoteDateCreated: string | null;
  pausedReason: string | null;
}

export interface ParsedNotebookResult {
  ok: boolean;
  stickyText?: string;
  todoTitle?: string;
  errorReason?: 'auth_required' | 'ui_changed' | 'malformed' | 'empty';
}

const CONFIG_KEY = 'komorebi_pet_config.json';
const STATE_KEY = 'komorebi_pet_state.json';
const RAW_LOG_KEY = 'komorebi_pet_raw_logs';
const INBOX_TODOS_KEY = 'komorebi_inbox_todos.txt';

/**
 * Modular Browser Bridge interface — allows swapping in a Playwright/Extension
 * runner later without touching UI components.
 */
export interface IBrowserBridge {
  readonly mode: 'clipboard-tab' | 'extension';
  openNotebookWithPrompt(notebookUrl: string, prompt: string): Promise<{ opened: boolean; copied: boolean }>;
}

export const clipboardBrowserBridge: IBrowserBridge = {
  mode: 'clipboard-tab',
  async openNotebookWithPrompt(notebookUrl, prompt) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(prompt);
      copied = true;
    } catch {
      copied = false;
    }
    let opened = false;
    if (notebookUrl.trim()) {
      const win = window.open(notebookUrl.trim(), '_blank', 'noopener,noreferrer');
      opened = !!win;
    }
    return { opened, copied };
  },
};

export function loadPetConfig(): PetLocalConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      return {
        syncEnabled: false,
        petName: 'Momo',
        notebookUrl: 'https://notebook.google.com/notebook/ccbe60b8-4f36-4d68-8021-1b5942c4b3bd',
        ...JSON.parse(raw),
      };
    }
  } catch {}
  return {
    notebookUrl: 'https://notebook.google.com/notebook/ccbe60b8-4f36-4d68-8021-1b5942c4b3bd',
    syncEnabled: false,
    petName: 'Momo',
  };
}

export function savePetConfig(cfg: PetLocalConfig) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ ...cfg, syncEnabled: false }));
}

export function loadPetState(today: string): PetLocalState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PetLocalState;
      if (parsed.lastCheckedDate !== today) {
        return {
          ...parsed,
          lastCheckedDate: today,
          yesterdayCompleted: 'unknown',
          pausedReason: null,
        };
      }
      return parsed;
    }
  } catch {}
  return {
    lastCheckedDate: today,
    yesterdayCompleted: 'unknown',
    lastNoteDateCreated: null,
    pausedReason: null,
  };
}

export function savePetState(state: PetLocalState) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export function saveDailyNoteFile(date: string, content: string) {
  localStorage.setItem(`komorebi_notes_${date}.txt`, content);
}

export function appendInboxTodoFile(line: string) {
  const prev = localStorage.getItem(INBOX_TODOS_KEY) || '';
  const next = prev ? `${prev}\n${line}` : line;
  localStorage.setItem(INBOX_TODOS_KEY, next);
}

export function logRawNotebookOutput(raw: string, reason: string) {
  try {
    const logs = JSON.parse(localStorage.getItem(RAW_LOG_KEY) || '[]') as {
      ts: string;
      reason: string;
      raw: string;
    }[];
    logs.unshift({ ts: new Date().toISOString(), reason, raw: raw.slice(0, 1500) });
    localStorage.setItem(RAW_LOG_KEY, JSON.stringify(logs.slice(0, 10)));
  } catch {}
}

/**
 * Safe parser: extracts ONLY the sticky-note section and refuses to guess
 * on login/auth pages, changed UI text, or malformed output.
 */
export function parseNotebookResponse(raw: string): ParsedNotebookResult {
  const text = raw.trim();
  if (!text) {
    return { ok: false, errorReason: 'empty' };
  }

  const lower = text.toLowerCase();
  if (
    lower.includes('sign in') ||
    lower.includes('accounts.google.com') ||
    lower.includes('choose an account') ||
    lower.includes('session expired')
  ) {
    logRawNotebookOutput(text, 'auth_required');
    return { ok: false, errorReason: 'auth_required' };
  }

  // Match explicit ===STICKY_NOTE=== ... ===END_STICKY_NOTE=== block
  const blockMatch = text.match(/===STICKY_NOTE===([\s\S]*?)===END_STICKY_NOTE===/i);
  let extracted = blockMatch?.[1]?.trim() || '';

  // Fallback: match "Sticky Note:" section if structured clearly
  if (!extracted) {
    const labelMatch = text.match(/sticky\s*note\s*:\s*([\s\S]{8,320})/i);
    extracted = labelMatch?.[1]?.trim() || '';
  }

  if (!extracted || extracted.length < 6) {
    logRawNotebookOutput(text, 'malformed');
    return { ok: false, errorReason: 'malformed' };
  }

  // Clean to max 4 concise lines for a sticky note
  const lines = extracted
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 4);

  const stickyText = lines.join('\n');
  const todoTitle = lines[0].replace(/^[-*•\d.)\s]+/, '').slice(0, 90);

  return { ok: true, stickyText, todoTitle };
}

/**
 * Duplicate guard: never overwrite existing notes or create duplicate
 * AI-generated notes for the same date.
 */
export function hasNoteForDateFromPet(
  stickyNotes: StickyNote[],
  tasks: Task[],
  date: string,
  candidateText: string
): boolean {
  const norm = candidateText.trim().toLowerCase().slice(0, 32);
  const dupNote = stickyNotes.some(
    (n) => n.pinnedDate === date && (n.id.startsWith('note-pet-') || n.text.trim().toLowerCase().startsWith(norm))
  );
  const dupTask = tasks.some(
    (t) => t.date === date && t.title.trim().toLowerCase() === candidateText.split('\n')[0].trim().toLowerCase()
  );
  return dupNote || dupTask;
}
