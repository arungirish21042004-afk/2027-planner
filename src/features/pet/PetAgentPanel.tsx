import React, { useMemo, useState } from 'react';
import { ChevronRight, ClipboardCheck, ExternalLink, Sparkles, Zap } from 'lucide-react';
import { useAppDataStore } from '../../store/useAppDataStore';
import { todayStr } from '../../domain/seedData';
import { PetSprite, type PetMoodState } from './PetSprite';
import { PROMPT_LIBRARY, fillPromptTemplate, pickTimeAwarePrompt } from './promptLibrary';
import {
  appendInboxTodoFile,
  clipboardBrowserBridge,
  hasNoteForDateFromPet,
  loadPetConfig,
  loadPetState,
  parseNotebookResponse,
  saveDailyNoteFile,
  savePetConfig,
  savePetState,
} from './notebookBridge';
import {
  buildWeeklyPrompt,
  filterNonDuplicateWeeklyItems,
  mapWeeklyBlocksToDays,
  parseWeeklyBlocksFromRaw,
  runWeeklyPlaywrightBridge,
} from './weeklyAutomation';

export const PetAgentPanel: React.FC = () => {
  const {
    roadmap,
    todayStudyLog,
    settings,
    checkin,
    focusRunning,
    stickyNotes,
    tasks,
    addStickyNote,
    addTask,
  } = useAppDataStore();

  const today = todayStr();
  const [open, setOpen] = useState(false);
  const [cfg, setCfg] = useState(() => loadPetConfig());
  const [petState, setPetState] = useState(() => loadPetState(today));
  const [selectedPromptId, setSelectedPromptId] = useState<string>('auto');
  const [pastedResponse, setPastedResponse] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [runningWeekly, setRunningWeekly] = useState(false);

  const activeMod = roadmap.find((m) => m.id === (todayStudyLog?.moduleId || 'mod-jan')) || roadmap[0];
  const waterMl = checkin?.waterMl || 0;
  const yesterdayMissed = petState.yesterdayCompleted === 'no';
  const lowEnergy = todayStudyLog?.mode === 'low-energy';

  // Expressive Pet State
  const moodState: PetMoodState = useMemo(() => {
    if (petState.pausedReason || yesterdayMissed) return 'retry_loop';
    if (todayStudyLog?.completedAt) return 'done';
    if (focusRunning) return 'working';
    if (waterMl < 750) return 'thirsty';
    return 'idle';
  }, [petState.pausedReason, yesterdayMissed, todayStudyLog?.completedAt, focusRunning, waterMl]);

  const now = new Date();
  const autoPrompt = pickTimeAwarePrompt(
    now.getHours(),
    now.getDay() === 0,
    yesterdayMissed,
    lowEnergy
  );
  const activePromptObj =
    selectedPromptId === 'auto'
      ? autoPrompt
      : PROMPT_LIBRARY.find((p) => p.id === selectedPromptId) || autoPrompt;

  const compiledPrompt = fillPromptTemplate(activePromptObj.template, {
    module: activeMod?.title || 'HTML Foundations',
    videoNumber: todayStudyLog?.videoNumber || activeMod?.currentVideoNumber || 1,
    yesterdayDone:
      petState.yesterdayCompleted === 'yes'
        ? 'Yes'
        : petState.yesterdayCompleted === 'no'
          ? 'Missed (repeat same video gently)'
          : 'Not checked yet',
    wakeTarget: settings?.wakeLadder.currentTargetWake || '07:30',
    leaveTarget: settings?.wakeLadder.currentTargetLeave || '08:30',
    waterMl,
  });

  const handleYesterdayChoice = (choice: 'yes' | 'no') => {
    const next = { ...petState, yesterdayCompleted: choice, pausedReason: null };
    setPetState(next);
    savePetState(next);
    setStatusMsg(
      choice === 'no'
        ? 'No guilt! Repeating the same chunk gently today.'
        : 'Awesome! Keeping your 1% streak steady.'
    );
  };

  const handleOpenNotebook = async () => {
    const res = await clipboardBrowserBridge.openNotebookWithPrompt(cfg.notebookUrl, compiledPrompt);
    setStatusMsg(
      res.copied
        ? 'Prompt copied! Paste it in Gemini Notebook, then paste the reply below.'
        : 'Notebook opened! Copy the prompt below and paste it there.'
    );
  };

  const applyWeeklyBlocks = async (blocks: string[]) => {
    const mapped = mapWeeklyBlocksToDays(blocks, today);
    const { toCreate, skippedCount } = filterNonDuplicateWeeklyItems(mapped, stickyNotes, tasks);

    for (const item of toCreate) {
      await addStickyNote(item.stickyText, item.isSunday ? 'sage' : 'butter', item.date);
      await addTask(item.todoTitle, item.date, 'Study', 'high');
      saveDailyNoteFile(item.date, item.stickyText);
      appendInboxTodoFile(`${item.date} | Coding | ${item.todoTitle}`);
    }

    const next = { ...petState, lastNoteDateCreated: today, pausedReason: null };
    setPetState(next);
    savePetState(next);
    setStatusMsg(
      `Weekly plan done! Added ${toCreate.length} day(s)${skippedCount ? `, skipped ${skippedCount} existing` : ''}. 🌸`
    );
  };

  const handleRunWeeklyAutomation = async () => {
    setRunningWeekly(true);
    setStatusMsg('Running Playwright bridge with your persistent pw_profile...');
    const weeklyPrompt = buildWeeklyPrompt({
      moduleTitle: activeMod?.title || 'HTML Foundations',
      currentVideo: todayStudyLog?.videoNumber || activeMod?.currentVideoNumber || 1,
      yesterdayMissed,
      wakeTarget: settings?.wakeLadder.currentTargetWake || '07:30',
      leaveTarget: settings?.wakeLadder.currentTargetLeave || '08:30',
      lowEnergyDefault: lowEnergy,
    });

    const res = await runWeeklyPlaywrightBridge(
      cfg.notebookUrl,
      weeklyPrompt,
      today,
      activeMod?.title || 'HTML Foundations',
      todayStudyLog?.videoNumber || activeMod?.currentVideoNumber || 1,
      yesterdayMissed
    );
    setRunningWeekly(false);

    if (res.status !== 'ok' || !res.notes?.length) {
      const pauseText = res.message || 'Paused safely. Check NotebookLM login or selectors.';
      const next = { ...petState, pausedReason: pauseText };
      setPetState(next);
      savePetState(next);
      setStatusMsg(pauseText);
      return;
    }

    await applyWeeklyBlocks(res.notes);
  };

  const handleExtractAndCreate = async () => {
    // Support multi-block 7-day paste as well as single sticky note paste
    const multiBlocks = parseWeeklyBlocksFromRaw(pastedResponse);
    if (multiBlocks.length > 1) {
      await applyWeeklyBlocks(multiBlocks);
      setPastedResponse('');
      return;
    }

    const parsed = parseNotebookResponse(pastedResponse);
    if (!parsed.ok || !parsed.stickyText) {
      const reasonText =
        parsed.errorReason === 'auth_required'
          ? 'Paused: Please sign in to Google / NotebookLM first (raw output logged).'
          : parsed.errorReason === 'empty'
            ? 'Paused: Paste the NotebookLM response first.'
            : 'Paused: Could not find ===STICKY_NOTE=== block. Raw output logged safely.';
      const next = { ...petState, pausedReason: reasonText };
      setPetState(next);
      savePetState(next);
      setStatusMsg(reasonText);
      return;
    }

    // Duplicate Guard
    if (hasNoteForDateFromPet(stickyNotes, tasks, today, parsed.stickyText)) {
      setStatusMsg('Already created for today — duplicate skipped safely.');
      return;
    }

    const isEnglish = activePromptObj.category === 'english';
    const noteColor = isEnglish ? 'sky' : 'butter';
    await addStickyNote(parsed.stickyText, noteColor, today);

    if (parsed.todoTitle) {
      await addTask(
        isEnglish ? `[English] ${parsed.todoTitle}` : parsed.todoTitle,
        today,
        isEnglish ? 'Break' : 'Study',
        isEnglish ? 'low' : 'high'
      );
      appendInboxTodoFile(`${today} | ${isEnglish ? 'English' : 'Coding'} | ${parsed.todoTitle}`);
    }

    saveDailyNoteFile(today, parsed.stickyText);
    const next = { ...petState, lastNoteDateCreated: today, pausedReason: null };
    setPetState(next);
    savePetState(next);
    setPastedResponse('');
    setStatusMsg('Sticky note + To-Do added safely! 🌸');
  };

  return (
    <>
      {/* Floating Cute Pet Companion Pill (Collapsed State) */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Digital Pet Companion"
          className="fixed right-4 bottom-20 md:bottom-5 z-40 flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E6E0D6] shadow-[0_12px_28px_-8px_rgba(31,30,28,0.22)] hover:scale-[1.03] transition cursor-pointer"
        >
          <PetSprite state={moodState} size={42} />
          <div className="text-left">
            <div className="text-xs font-extrabold text-[#1F1E1C] leading-tight">
              {cfg.petName}
            </div>
            <div className="text-[10px] font-semibold text-[#7C776E]">
              {moodState === 'thirsty'
                ? 'Needs water 💧'
                : moodState === 'retry_loop'
                  ? 'Gentle retry 🔁'
                  : moodState === 'done'
                    ? 'Done today! 🌸'
                    : moodState === 'working'
                      ? 'Studying ✨'
                      : 'Study buddy'}
            </div>
          </div>
        </button>
      )}

      {/* Lightweight Collapsible Side Panel */}
      {open && (
        <aside
          aria-label="Digital Pet AI Side Panel"
          className="fixed right-3 bottom-20 md:bottom-4 top-20 w-[calc(100vw-24px)] sm:w-[350px] z-40 bg-white/95 backdrop-blur-md rounded-3xl border border-[#E6E0D6] shadow-[0_24px_60px_-15px_rgba(31,30,28,0.28)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#ECE8E0] bg-[#FAF8F4] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <PetSprite state={moodState} size={46} />
              <div>
                <div className="text-sm font-extrabold text-[#1F1E1C]">{cfg.petName} • Pet Guide</div>
                <div className="text-[11px] font-medium text-[#7C776E]">
                  {activeMod?.title} • Video #{todayStudyLog?.videoNumber || 1}
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-[#ECE8E0] flex items-center justify-center text-[#6E6960] cursor-pointer"
              title="Minimize"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {/* 1. Yesterday Completion Check (y/n) */}
            <div className="p-3 rounded-2xl bg-[#FAF8F4] border border-[#ECE8E0] space-y-2">
              <div className="font-bold text-[#1F1E1C]">Did you finish yesterday’s coding chunk?</div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleYesterdayChoice('yes')}
                  className={`flex-1 py-1.5 rounded-xl font-bold border cursor-pointer ${
                    petState.yesterdayCompleted === 'yes'
                      ? 'bg-[#C9F2D0] border-[#6FA881] text-[#163B1F]'
                      : 'bg-white border-[#E6E0D6]'
                  }`}
                >
                  Yes ✓
                </button>
                <button
                  onClick={() => handleYesterdayChoice('no')}
                  className={`flex-1 py-1.5 rounded-xl font-bold border cursor-pointer ${
                    petState.yesterdayCompleted === 'no'
                      ? 'bg-[#FFF099] border-[#D9B44A] text-[#3B330D]'
                      : 'bg-white border-[#E6E0D6]'
                  }`}
                >
                  Missed (Retry)
                </button>
              </div>
            </div>

            {/* 2. Time-Aware Prompt Library (16 Prompts) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#1F1E1C] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#E8503A]" /> Time-Aware Prompt ({PROMPT_LIBRARY.length})
                </label>
                <span className="text-[10px] font-semibold text-[#8C867B]">{activePromptObj.timeWindow}</span>
              </div>
              <select
                value={selectedPromptId}
                onChange={(e) => setSelectedPromptId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] font-semibold outline-none"
              >
                <option value="auto">Auto ({autoPrompt.label})</option>
                {PROMPT_LIBRARY.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.category}] {p.label}
                  </option>
                ))}
              </select>
              <div className="p-2.5 rounded-xl bg-[#F6F3EE] text-[11px] text-[#4A463F] leading-relaxed select-all">
                {compiledPrompt}
              </div>
            </div>

            {/* 3. Gemini Notebook (NotebookLM) Browser Bridge */}
            <div className="space-y-2 pt-2 border-t border-[#ECE8E0]">
              <label className="block font-bold text-[#1F1E1C]">Gemini Notebook URL (No API Key)</label>
              <input
                type="url"
                value={cfg.notebookUrl}
                onChange={(e) => {
                  const next = { ...cfg, notebookUrl: e.target.value };
                  setCfg(next);
                  savePetConfig(next);
                }}
                placeholder="https://notebooklm.google.com/notebook/..."
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-[11px] outline-none"
              />
              <button
                onClick={handleRunWeeklyAutomation}
                disabled={runningWeekly}
                className="w-full py-2.5 rounded-xl bg-[#E8503A] hover:bg-[#D13F2A] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Zap className="w-3.5 h-3.5" />
                {runningWeekly ? 'Running Weekly Automation...' : 'Run Weekly Automation (7 Days)'}
              </button>
              <button
                onClick={handleOpenNotebook}
                className="w-full py-2 rounded-xl bg-[#1F1E1C] hover:bg-[#3A3732] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Copy Prompt & Open Notebook
              </button>
            </div>

            {/* 4. Safe Parser & Duplicate-Guarded Pinboard Import */}
            <div className="space-y-2 pt-2 border-t border-[#ECE8E0]">
              <label className="block font-bold text-[#1F1E1C]">Paste Notebook Reply</label>
              <textarea
                rows={3}
                value={pastedResponse}
                onChange={(e) => setPastedResponse(e.target.value)}
                placeholder="Paste reply containing ===STICKY_NOTE=== ... ===END_STICKY_NOTE==="
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-[11px] outline-none resize-none"
              />
              <button
                onClick={handleExtractAndCreate}
                className="w-full py-2.5 rounded-xl bg-[#E8503A] hover:bg-[#D13F2A] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" /> Extract Sticky Note + To-Do
              </button>
            </div>

            {statusMsg && (
              <div className="p-2.5 rounded-xl bg-[#FFF099]/60 border border-[#E6D47A] text-[#3B330D] font-semibold">
                {statusMsg}
              </div>
            )}

            <div className="text-[10px] text-[#8C867B] pt-1">
              Local-first mode • Cross-device sync disabled in v1
            </div>
          </div>
        </aside>
      )}
    </>
  );
};
