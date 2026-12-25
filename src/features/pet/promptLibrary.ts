export type DaySlotId =
  | 'morning_wake'
  | 'morning_prep'
  | 'commute_to_office'
  | 'office_midday'
  | 'office_wrapup'
  | 'commute_home'
  | 'dinner_reset'
  | 'coding_full'
  | 'coding_half'
  | 'coding_low_energy'
  | 'retry_day'
  | 'english_commute'
  | 'night_winddown'
  | 'sunday_revision'
  | 'sunday_practice'
  | 'sunday_plan';

export interface PromptTemplate {
  id: DaySlotId;
  label: string;
  timeWindow: string;
  startHour: number;
  endHour: number;
  category: 'coding' | 'english' | 'routine' | 'review';
  template: string;
}

export const PROMPT_LIBRARY: PromptTemplate[] = [
  {
    id: 'morning_wake',
    label: 'Morning Wake-Up Check',
    timeWindow: '07:00 – 07:45',
    startHour: 7,
    endHour: 8,
    category: 'routine',
    template: `Using Atomic Habits (1% better, no guilt), create ONE tiny morning sticky note for Arun (target wake: {{wakeTarget}}). Keep it under 3 lines. Output inside ===STICKY_NOTE=== and ===END_STICKY_NOTE===.`,
  },
  {
    id: 'morning_prep',
    label: 'Ready by 8:00 AM Cue',
    timeWindow: '07:45 – 08:30',
    startHour: 7,
    endHour: 9,
    category: 'routine',
    template: `Arun needs to be ready by 8:00 AM and leave by {{leaveTarget}} for Govindpuri office. Give a 2-line Atomic Habits habit-stacking cue for packing bag & water bottle. Format inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'commute_to_office',
    label: 'Morning Metro — English Tag',
    timeWindow: '08:30 – 10:00',
    startHour: 8,
    endHour: 10,
    category: 'english',
    template: `Arun is on the metro to Govindpuri. Suggest ONE 15-min zero-pressure English practice micro-task (separate from coding). Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'office_midday',
    label: 'Office Hydration & Posture',
    timeWindow: '10:00 – 14:00',
    startHour: 10,
    endHour: 14,
    category: 'routine',
    template: `Arun is at his graphic design job (10:00–18:30). Give a calm 2-line reminder for water ({{waterMl}}ml so far) and eye rest without breaking focus. Format inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'office_wrapup',
    label: 'Pre-Leave Transition',
    timeWindow: '17:30 – 18:30',
    startHour: 17,
    endHour: 19,
    category: 'routine',
    template: `Office is ending soon. Give Arun a 2-line shutdown cue so he leaves smoothly for the metro and saves mental energy for tonight's {{module}} Video #{{videoNumber}}. Format inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'commute_home',
    label: 'Evening Metro — English (Optional)',
    timeWindow: '18:30 – 20:15',
    startHour: 18,
    endHour: 20,
    category: 'english',
    template: `Evening metro ride home. Give ONE optional 15-min English listening/speaking cue (tagged English only, never mixed with coding). Format inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'dinner_reset',
    label: '8:15 PM Dinner & Reset',
    timeWindow: '20:15 – 20:45',
    startHour: 20,
    endHour: 21,
    category: 'routine',
    template: `Arun just got home. Give a 2-line reset cue: eat dinner, drink water, and open laptop for 8:45 PM coding ({{module}} Video #{{videoNumber}}). Format inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'coding_full',
    label: '8:45 PM Full Coding Block',
    timeWindow: '20:45 – 22:00',
    startHour: 20,
    endHour: 22,
    category: 'coding',
    template: `Based on Atomic Habits & Arun's roadmap (HTML -> CSS -> JS -> React -> Core Java -> SQL -> Spring Boot -> Hibernate), Arun is on {{module}} Video #{{videoNumber}}. Yesterday completed: {{yesterdayDone}}. Break tonight's 8:45–10:00 PM slot into 3 tiny steps: (1) Watch 1 video, (2) 5 lines notes, (3) Type code. NO overload. Output ONLY inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'coding_half',
    label: 'Half-Video Split Chunk',
    timeWindow: '20:45 – 21:30',
    startHour: 20,
    endHour: 22,
    category: 'coding',
    template: `Arun wants to split {{module}} Video #{{videoNumber}} into Part A (first 20–25 min) tonight and Part B tomorrow so there is zero overwhelm. Write a 3-line sticky note for Part A + typing 1 small code snippet. Format inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'coding_low_energy',
    label: 'Tired / Low-Energy Mode (20m)',
    timeWindow: 'Any Evening',
    startHour: 20,
    endHour: 23,
    category: 'coding',
    template: `Arun is tired tonight after office. Apply the Atomic Habits 2-minute / minimum-viable rule for {{module}} Video #{{videoNumber}}: just 20 min video + 5 lines of notes so the streak stays alive with zero guilt. Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'retry_day',
    label: 'Missed Yesterday — Gentle Retry',
    timeWindow: 'Anytime',
    startHour: 0,
    endHour: 24,
    category: 'coding',
    template: `Arun missed yesterday's study. Rule: NEVER stack 2 videos in one night and NO guilt. Repeat {{module}} Video #{{videoNumber}} gently in a tiny chunk today. Output a calm 3-line sticky note inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'english_commute',
    label: 'Daily 30m English Micro-Prompt',
    timeWindow: 'Commute / Break',
    startHour: 9,
    endHour: 19,
    category: 'english',
    template: `Create ONE standalone 15–30 min English practice micro-task for Arun (speaking or reading). Keep it tagged [English] and separate from coding. Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'night_winddown',
    label: '10:00 PM Phone-Free Wind Down',
    timeWindow: '22:00 – 23:00',
    startHour: 22,
    endHour: 24,
    category: 'routine',
    template: `It's 10:00 PM. Give Arun a 2-line Atomic Habits cue to put his phone away from the bed and sleep on time for his {{wakeTarget}} wake goal. Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'sunday_revision',
    label: 'Sunday: Revise the Week',
    timeWindow: 'Sunday Morning',
    startHour: 9,
    endHour: 13,
    category: 'review',
    template: `Today is Sunday. Create a calm 3-line sticky note to review what Arun learned in {{module}} this week without adding new videos. Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'sunday_practice',
    label: 'Sunday: 1 Small Coding Practice',
    timeWindow: 'Sunday Afternoon',
    startHour: 14,
    endHour: 18,
    category: 'coding',
    template: `Give Arun ONE tiny, fun 25-minute hands-on practice exercise for {{module}} (up to Video #{{videoNumber}}). Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
  {
    id: 'sunday_plan',
    label: 'Sunday: Plan Next Week Lightly',
    timeWindow: 'Sunday Evening',
    startHour: 18,
    endHour: 21,
    category: 'review',
    template: `Help Arun pick 3 realistic micro-goals for next week in {{module}} (respecting his 10:00–18:30 job). Output inside ===STICKY_NOTE=== ... ===END_STICKY_NOTE===.`,
  },
];

export function pickTimeAwarePrompt(
  hour: number,
  isSunday: boolean,
  yesterdayMissed: boolean,
  lowEnergy: boolean
): PromptTemplate {
  if (yesterdayMissed) {
    return PROMPT_LIBRARY.find((p) => p.id === 'retry_day')!;
  }
  if (isSunday) {
    if (hour < 13) return PROMPT_LIBRARY.find((p) => p.id === 'sunday_revision')!;
    if (hour < 18) return PROMPT_LIBRARY.find((p) => p.id === 'sunday_practice')!;
    return PROMPT_LIBRARY.find((p) => p.id === 'sunday_plan')!;
  }
  if (hour >= 20 && hour < 22) {
    return PROMPT_LIBRARY.find((p) => p.id === (lowEnergy ? 'coding_low_energy' : 'coding_full'))!;
  }
  if (hour >= 22 || hour < 6) {
    return PROMPT_LIBRARY.find((p) => p.id === 'night_winddown')!;
  }
  if (hour < 8) return PROMPT_LIBRARY.find((p) => p.id === 'morning_wake')!;
  if (hour < 10) return PROMPT_LIBRARY.find((p) => p.id === 'commute_to_office')!;
  if (hour < 17) return PROMPT_LIBRARY.find((p) => p.id === 'office_midday')!;
  if (hour < 19) return PROMPT_LIBRARY.find((p) => p.id === 'office_wrapup')!;
  return PROMPT_LIBRARY.find((p) => p.id === 'commute_home')!;
}

export function fillPromptTemplate(
  template: string,
  vars: {
    module: string;
    videoNumber: number;
    yesterdayDone: string;
    wakeTarget: string;
    leaveTarget: string;
    waterMl: number;
  }
): string {
  return template
    .replaceAll('{{module}}', vars.module)
    .replaceAll('{{videoNumber}}', String(vars.videoNumber))
    .replaceAll('{{yesterdayDone}}', vars.yesterdayDone)
    .replaceAll('{{wakeTarget}}', vars.wakeTarget)
    .replaceAll('{{leaveTarget}}', vars.leaveTarget)
    .replaceAll('{{waterMl}}', String(vars.waterMl));
}
