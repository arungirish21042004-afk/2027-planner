# GUIDE 2: HAR FILE (Project Ki Har Ek File Ki Poori Detail)

Is guide mein hum **Komorebi (`komorebi-planner`)** ki **har ek file** ko ek-ek karke samjhenge — koi file chhodi nahi gayi hai. Har file ke liye 6 baatein batayi gayi hain: Location, Kya karti hai, Kya NAHI karti, Dependencies (kise use karti hai / kaun ise use karta hai), Important functions/components, aur Delete karne par kya tootega.

---

## PART A: Root Config & Public Files

### 1. `.gitignore`
- **Location:** `komorebi-planner/.gitignore`
- **Kya karti hai:** Git ko batati hai ki `node_modules/`, `dist/`, `.env`, `.env.local`, `*.log`, `.DS_Store`, `Thumbs.db` ko GitHub par push mat karo.
- **Kya NAHI karti:** App chalane ya build karne mein iska koi role nahi hai.
- **Kaun use karta hai:** `git` command. Kisi code file ko import nahi karti.
- **Delete karne par:** App chalta rahega, par `git add -A` karne par `node_modules/` (hazaaron files) galti se Git mein track ho sakti hain.

### 2. `index.html`
- **Location:** `komorebi-planner/index.html`
- **Kya karti hai:** Poori web app ka **ekmatra HTML page** hai (Single Page App). Google Fonts (`Fraunces`, `JetBrains Mono`, `Plus Jakarta Sans`), app icon (`komorebi-logo.svg`), `<div id="root"></div>`, aur `<script type="module" src="/src/main.tsx">` load karti hai.
- **Kya NAHI karti:** Ismein koi button, calendar, ya data logic nahi likha hota — wo sab React `main.tsx` ke zariye `#root` mein bharta hai.
- **Use karti hai:** `/icons/komorebi-logo.svg`, `/src/main.tsx`, Google Fonts. **Kaun use karta hai:** Browser aur Vite build.
- **Delete karne par:** Browser ko kuch bhi dikhega hi nahi — poora app aur build fail ho jayega.

### 3. `package.json`
- **Location:** `komorebi-planner/package.json`
- **Kya karti hai:** Project ka naam (`komorebi-planner`), scripts (`dev`, `build`, `preview`), aur saare libraries (`react`, `dexie`, `zustand`, `exceljs`, `framer-motion`, `date-fns`, `lucide-react`, `tailwindcss`, `vite`) ki list rakhti hai.
- **Kya NAHI karti:** Khud code execute nahi karti.
- **Kaun use karta hai:** `npm install`, `npm run dev`, `npm run build`.
- **Delete karne par:** `npm` commands kaam nahi karengi; naye PC par packages install nahi ho payenge.

### 4. `package-lock.json`
- **Location:** `komorebi-planner/package-lock.json`
- **Kya karti hai:** `node_modules` mein install hue har package ka exact version number aur download link lock rakhti hai.
- **Kya NAHI karti:** Runtime par browser ise load nahi karta.
- **Kaun use karta hai:** `npm install`.
- **Delete karne par:** App chalta rahega, bas agli baar `npm install` thoda alag minor version install kar sakta hai.

### 5. `tsconfig.json` & `tsconfig.tsbuildinfo`
- **Location:** `komorebi-planner/tsconfig.json` aur `komorebi-planner/tsconfig.tsbuildinfo`
- **Kya karti hai:** `tsconfig.json` TypeScript compiler ko strict rules deti hai (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `jsx: "react-jsx"`). `tsconfig.tsbuildinfo` incremental build cache hai taaki `tsc -b` agli baar tez chale.
- **Kya NAHI karti:** Browser mein run nahi hoti.
- **Kaun use karta hai:** `npm run build` (`tsc -b`) aur code editor (VS Code).
- **Delete karne par:** `tsconfig.tsbuildinfo` delete karne se kuch nahi tootega (dobara ban jayegi). `tsconfig.json` delete karne par `tsc -b` fail ho jayega.

### 6. `vite.config.ts`
- **Location:** `komorebi-planner/vite.config.ts`
- **Kya karti hai:** Vite dev server aur build ko configure karti hai — `react()`, `tailwindcss()`, aur `VitePWA(...)` (jo `dist/sw.js` service worker aur installable manifest banata hai).
- **Kya NAHI karti:** App ke UI ya database se seedha lena-dena nahi hai.
- **Kaun use karta hai:** `vite` CLI (`npm run dev`, `npm run build`).
- **Delete karne par:** Tailwind CSS compile nahi hoga, React JSX nahi chalega, aur PWA service worker nahi banega.

### 7. `public/manifest.webmanifest`
- **Location:** `komorebi-planner/public/manifest.webmanifest`
- **Kya karti hai:** Browser/Phone ko batati hai ki app install karne par naam `Komorebi`, `display: standalone`, background `#FAF6EF`, aur icon `/icons/komorebi-logo.svg` hoga.
- **Kya NAHI karti:** Offline caching khud nahi karti (wo `vite-plugin-pwa` ka generated `sw.js` karta hai).
- **Use karti hai:** `/icons/komorebi-logo.svg`.
- **Delete karne par:** Static manifest file missing hogi (halanki `vite-plugin-pwa` build ke waqt apna `dist/manifest.webmanifest` bhi generate karta hai).

### 8. `public/icons/komorebi-logo.svg`
- **Location:** `komorebi-planner/public/icons/komorebi-logo.svg`
- **Kya karti hai:** Komorebi ka original SVG logo (cream background par green leaves aur sun) dikhati hai.
- **Kya NAHI karti:** Koi logic nahi hai.
- **Kaun use karta hai:** `index.html`, `App.tsx`, `AppShell.tsx`, `vite.config.ts`, `manifest.webmanifest`.
- **Delete karne par:** Header aur browser tab mein logo broken icon dikhega.

---

## PART B: Entry & Styles

### 9. `src/main.tsx`
- **Location:** `komorebi-planner/src/main.tsx`
- **Kya karti hai:** App ka **JavaScript/React starting point** hai. `global.css` load karti hai aur `index.html` ke `#root` div ke andar `<App />` ko render karti hai.
- **Kya NAHI karti:** Koi UI design ya data fetch khud nahi karti.
- **Use karti hai:** `./styles/global.css`, `./App.tsx`. **Kaun use karta hai:** `index.html`.
- **Delete karne par:** Page bilkul blank white screen dikhayega.

### 10. `src/App.tsx`
- **Location:** `komorebi-planner/src/App.tsx`
- **Kya karti hai:** Poore app ka **main frame** banati hai — Top Header (`Komorebi`, 6 desktop tabs, Streak/Level badge), `AnimatePresence` ke saath active tab ka view (`TodayView`, `CalendarView`, `WeekDiaryView`, `PinboardView`, `FocusDialView`, `StudyAndTrackerView`), aur Mobile Bottom Navigation + `More` sheet.
- **Kya NAHI karti:** Database queries ya individual cards ka logic khud nahi likhti.
- **Use karti hai:** `useAppDataStore.ts`, aur saare 6 `features/*` views. **Kaun use karta hai:** `main.tsx`.
- **Important Component — `App`:**
  - *Input:* `useAppDataStore` se `ready`, `activeTab`, `focusRunning`, `gamification`, `settings`.
  - *Kaam:* Mount hone par `bootstrap()` chalati hai; `focusRunning` true hone par har `500ms` mein `tickFocus()` chalati hai; `activeTab` ke hisaab se sahi screen render karti hai.
  - *Output:* Responsive header, active screen, aur mobile bottom nav.
- **Delete karne par:** Poora app toot jayega (`main.tsx` fail hoga).

### 11. `src/styles/tokens.css`
- **Location:** `komorebi-planner/src/styles/tokens.css`
- **Kya karti hai:** CSS Variables (`--bg-page`, `--bg-surface`, `--accent`, `--text-primary`, `--hero-sky-top`, etc.) define karti hai — default `meadow` theme ke saath `[data-theme='koi'|'coral'|'night'|'winter']` aur `[data-tod='morning'|'evening'|'night']` ke colors.
- **Kya NAHI karti:** Layout (`flex`, `grid`) ya animation logic nahi rakhti.
- **Kaun use karta hai:** `global.css`, `HeroCanvas.tsx`, aur saare components jo `var(--...)` use karte hain.
- **Delete karne par:** Saare background, text colors aur theme transitions gayab ho jayenge.

### 12. `src/styles/global.css`
- **Location:** `komorebi-planner/src/styles/global.css`
- **Kya karti hai:** `@import 'tailwindcss'` aur `./tokens.css` load karti hai; body font, `.font-serif-heading`, `.font-mono-num`, `.paper-card` styling, `.pb-safe` (mobile safe area), aur `prefers-reduced-motion` rules set karti hai.
- **Kya NAHI karti:** Theme color values khud define nahi karti (`tokens.css` se leti hai).
- **Use karti hai:** `tokens.css`. **Kaun use karta hai:** `main.tsx`.
- **Delete karne par:** Tailwind utilities aur paper-card styling kaam karna band kar dengi.

---

## PART C: Domain (Data Ka Naksha & Shuruati Data)

### 13. `src/domain/models.ts`
- **Location:** `komorebi-planner/src/domain/models.ts`
- **Kya karti hai:** Sirf TypeScript `type` aur `interface` define karti hai — `Task`, `Habit`, `HabitLog`, `StickyNote`, `TimeEntry`, `PhoneUrgeLog`, `RoadmapModule`, `DailyStudyLog`, `RevisionReminder`, `EnglishTagLog`, `DailyCheckin`, `AppSettings`, `GamificationState`, `JournalEntry`, `Goal`, `Book` (ye last 3 types future ke liye defined hain).
- **Kya NAHI karti:** Compile hone ke baad runtime par koi code run nahi karti (sirf TypeScript checking ke liye hai).
- **Kaun use karta hai:** Lagbhag har `.ts` aur `.tsx` file (`seedData.ts`, `interfaces.ts`, `dexieDb.ts`, `useAppDataStore.ts`, views).
- **Delete karne par:** Poora TypeScript build (`tsc -b`) fail ho jayega.

### 14. `src/domain/seedData.ts`
- **Location:** `komorebi-planner/src/domain/seedData.ts`
- **Kya karti hai:** Jab user pehli baar app kholta hai (ya reset karta hai), tab Arun ka 2027 planner data banakar deti hai.
- **Kya NAHI karti:** Database mein khud write nahi karti (wo `dexieRepository.ts` karta hai).
- **Use karti hai:** `date-fns`, `models.ts`. **Kaun use karta hai:** `dexieRepository.ts`, `useAppDataStore.ts` (`todayStr`), `StudyAndTrackerView.tsx` (`todayStr`).
- **Important Functions:**
  - `todayStr()`: Aaj ki date `'yyyy-MM-dd'` string mein deta hai.
  - `createInitialSettings()`: Arun ka default workday schedule (`07:30`–`23:00`), `wakeLadder` (`07:30 -> 07:00`), `distractionLimits` (`30m` Reels, `45m` YT) return karta hai.
  - `createInitialRoadmap()`: Jan (*HTML Foundations*) se Dec (*Final Project*) tak 8 `RoadmapModule` array return karta hai.
  - `createInitialTasks()`, `createInitialHabits()`, `createInitialStickyNotes()`, `createInitialTimeEntries()`, `createInitialStudyLog()`, `createInitialCheckin()`, `createInitialGamification()`: Sample data return karte hain.
- **Delete karne par:** Pehli baar app kholne par data initialize nahi hoga aur `todayStr` import fail hoga.

---

## PART D: Repositories & Storage (IndexedDB)

### 15. `src/repositories/interfaces.ts`
- **Location:** `komorebi-planner/src/repositories/interfaces.ts`
- **Kya karti hai:** `IPlannerRepository` contract (rulebook) define karti hai ki storage layer mein kaunse methods hone chahiye (`listTasks`, `upsertTask`, `addTimeEntry`, etc.), saath mein future ke liye `ITrackerBridge` aur `IDistractionBlockerBridge` interfaces bhi rakhti hai.
- **Kya NAHI karti:** Asli database code ya implementation nahi likhti.
- **Use karti hai:** `models.ts`. **Kaun use karta hai:** `dexieRepository.ts`, `repositories/index.ts`.
- **Delete karne par:** Repository layer ka TypeScript contract toot jayega.

### 16. `src/repositories/dexieDb.ts`
- **Location:** `komorebi-planner/src/repositories/dexieDb.ts`
- **Kya karti hai:** `KomorebiDB` class banati hai jo browser ke IndexedDB mein `'komorebi_planner_db_v1'` database aur uski 13 tables (`settings`, `gamification`, `tasks`, `habits`, `habitLogs`, `stickyNotes`, `timeEntries`, `urgeLogs`, `roadmapModules`, `studyLogs`, `revisions`, `englishTags`, `dailyCheckins`) define karti hai, aur `db` object export karti hai.
- **Kya NAHI karti:** Business logic (jaise XP jodna ya sample data banana) nahi karti.
- **Use karti hai:** `dexie`, `models.ts`. **Kaun use karta hai:** `dexieRepository.ts`.
- **Delete karne par:** IndexedDB database create/open nahi ho payega.

### 17. `src/repositories/dexieRepository.ts`
- **Location:** `komorebi-planner/src/repositories/dexieRepository.ts`
- **Kya karti hai:** `DexiePlannerRepository` class mein `IPlannerRepository` ke saare methods ko asli Dexie database calls se implement karti hai (read, write, delete, `exportAllJson`, `importAllJson`, `clearSampleData`, `resetAllData`, `toggleHabitForDate` jo XP bhi `+15` badhata hai).
- **Kya NAHI karti:** `listJournalEntries`, `listGoals`, `listBooks` abhi empty `[]` return karte hain aur unke upsert/delete methods empty stubs hain (kyunki Journal/Goals/Library screens abhi nahi banayi gayi hain).
- **Use karti hai:** `dexieDb.ts`, `interfaces.ts`, `models.ts`, `seedData.ts`. **Kaun use karta hai:** `repositories/index.ts`.
- **Delete karne par:** App koi bhi data save ya load nahi kar payega.

### 18. `src/repositories/index.ts`
- **Location:** `komorebi-planner/src/repositories/index.ts`
- **Kya karti hai:** `DexiePlannerRepository` ka ek instance banakar `plannerRepo` naam se export karti hai.
- **Kya NAHI karti:** Koi logic nahi likhti — sirf switchboard ka kaam karti hai (kal ko API repo lagana ho toh sirf isi ek line ko badalna hoga).
- **Use karti hai:** `dexieRepository.ts`, `interfaces.ts`. **Kaun use karta hai:** `useAppDataStore.ts`.
- **Delete karne par:** `useAppDataStore.ts` database se connect nahi ho payega.

---

## PART E: State & Services

### 19. `src/store/useAppDataStore.ts`
- **Location:** `komorebi-planner/src/store/useAppDataStore.ts`
- **Kya karti hai:** Poore app ka **main dimag (Zustand store)** hai. IndexedDB se saara data load karti hai (`bootstrap`), UI ko live state deti hai, aur saare user actions chalati hai (tasks, habits, water, mood, sleep, wake ladder, study log, 1/7/30-day revisions, sticky notes, time tracker, phone urge log, aur timestamp-accurate focus timer).
- **Kya NAHI karti:** Khud koi HTML/JSX UI render nahi karti.
- **Use karti hai:** `zustand`, `date-fns`, `repositories/index.ts`, `seedData.ts`, `models.ts`. **Kaun use karta hai:** `App.tsx`, aur saare 5 feature views (`TodayView`, `CalendarView`, `WeekDiaryView`, `PinboardView`, `FocusDialView`, `StudyAndTrackerView`).
- **Important Functions:**
  - `bootstrap()`: DB initialize karke saari 13 cheezein parallel load karti hai aur `<html>` par `data-theme` / `data-tod` set karti hai.
  - `addTask`, `toggleTask`, `deleteTask`, `rescheduleMissedToTomorrow`: Tasks manage karti hain (`toggleTask` complete hone par `+10 XP` deta hai).
  - `toggleHabit`, `addWater`, `undoWater`, `setMood`, `setSleepHours`, `recordWakeResult`: Daily wellness aur 5-min wake ladder update karti hain.
  - `toggleStudyPart('notesDone' | 'codeTyped' | 'completeVideo')`: Video complete hone par `completedVideos` badhati hai, `+25 XP` deti hai, aur **1, 7, 30 din** ki `RevisionReminder` entries banati hai.
  - `startFocus`, `pauseFocus`, `resetFocus`, `tickFocus`: `Date.now()` timestamp se accurate countdown chalati hai; timer 0 hone par `TimeEntry` save karke `+20 XP` deti hai.
- **Delete karne par:** Poori app ka state aur har button ka action toot jayega.

### 20. `src/store/usePlannerStore.ts`
- **Location:** `komorebi-planner/src/store/usePlannerStore.ts`
- **Kya karti hai:** Step 2 ke shuruati shell ke liye banaya gaya chhota UI store (`activeScreen`, `quickAddOpen`, `searchOpen`, `bloomCount`).
- **Kya NAHI karti:** IndexedDB ya asli tasks/habits ko save nahi karti.
- **Kaun use karta hai:** Sirf `AppShell.tsx` (jo khud bhi ab active nahi hai). Active `App.tsx` ise use **nahi** karta.
- **Delete karne par:** Active app bilkul chalta rahega (bas `AppShell.tsx` mein TypeScript error aayega jab tak `AppShell.tsx` bhi na hataya jaye).

### 21. `src/services/excelExport.ts`
- **Location:** `komorebi-planner/src/services/excelExport.ts`
- **Kya karti hai:** `TimeEntry[]` array lekar `ExcelJS` se `.xlsx` file banati hai jisme 2 worksheets hoti hain — `'Time Entries'` (date, start, end, category, duration, note) aur `'Summary'` (har category ke total minutes aur hours) — aur browser mein download trigger karti hai.
- **Kya NAHI karti:** Database ko modify nahi karti.
- **Use karti hai:** `exceljs`, `models.ts`. **Kaun use karta hai:** `StudyAndTrackerView.tsx`.
- **Important Function — `exportTimeEntriesToExcel(entries)`:**
  - *Input:* `TimeEntry[]`
  - *Kaam:* Workbook banakar dono sheets bharti hai, Blob banati hai, aur `komorebi-time-tracker-YYYY-MM-DD.xlsx` download karwati hai.
  - *Output:* `Promise<void>`.
- **Delete karne par:** `StudyAndTrackerView.tsx` mein "Export to Excel" button toot jayega aur build fail hoga.

---

## PART F: Reusable UI Components

### 22. `src/components/layout/AppShell.tsx`
- **Location:** `komorebi-planner/src/components/layout/AppShell.tsx`
- **Kya karti hai:** Step 2 mein banaya gaya purana responsive shell (desktop left sidebar + tablet icon rail + mobile bottom nav) hai.
- **Kya NAHI karti:** Current active app mein use **nahi** ho rahi (kyunki `App.tsx` mein Pinvale-style naya top/bottom bar bana diya gaya hai).
- **Use karti hai:** `lucide-react`, `models.ts`, `usePlannerStore.ts`. **Kaun use karta hai:** Koi active file ise import nahi karti.
- **Delete karne par:** Active app par koi asar nahi padega.

### 23. `src/components/scene/HeroScene.tsx`
- **Location:** `komorebi-planner/src/components/scene/HeroScene.tsx`
- **Kya karti hai:** Today screen ke upar **rich storybook nature scene** dikhati hai: 5 themes (`meadow`, `koi`, `coral`, `night`, `winter`) ki SVG artwork + Canvas par swimming Koi fish (jo mouse/finger follow karti hain) aur particles (snow/bubbles/fireflies) + blooming collectibles (`🌷/🪷/🫧/✨/🌟`) + neeche **Morning / Day / Evening / Night** aur **Theme** switcher bar.
- **Kya NAHI karti:** Database mein khud save nahi karti; `onChangeTod` aur `onCycleTheme` props ke zariye parent ko batati hai.
- **Use karti hai:** `framer-motion`, `lucide-react`, `models.ts`. **Kaun use karta hai:** `TodayView.tsx`.
- **Delete karne par:** `TodayView.tsx` mein hero scene toot jayega.

### 24. `src/components/scene/HeroCanvas.tsx`
- **Location:** `komorebi-planner/src/components/scene/HeroCanvas.tsx`
- **Kya karti hai:** Pure HTML5 `<canvas>` par rolling hills, sun/moon, water ripples, particles, aur koi fish draw karti hai (`CalendarView` ke upar banner mein use hoti hai).
- **Kya NAHI karti:** SVG cottages ya time-of-day switcher buttons nahi rakhti (`HeroScene.tsx` rakhta hai).
- **Use karti hai:** `models.ts`. **Kaun use karta hai:** `CalendarView.tsx`.
- **Delete karne par:** `CalendarView.tsx` ka top banner toot jayega.

### 25. `src/components/widgets/WaterGlassCard.tsx`
- **Location:** `komorebi-planner/src/components/widgets/WaterGlassCard.tsx`
- **Kya karti hai:** Animated paani ka glass dikhati hai — `+ Pour a glass` dabane par upar se paani girne ka animation, floating ice cubes, rising water level, aur `-` undo button.
- **Kya NAHI karti:** Water goal change nahi karti; sirf `onPour(250)` aur `onUndo()` callbacks chalati hai.
- **Use karti hai:** `framer-motion`, `lucide-react`. **Kaun use karta hai:** `TodayView.tsx`.
- **Delete karne par:** `TodayView.tsx` mein Drink Water card toot jayega.

### 26. `src/components/widgets/MoodSleepCards.tsx`
- **Location:** `komorebi-planner/src/components/widgets/MoodSleepCards.tsx`
- **Kya karti hai:** 2 cards render karti hai: (1) **"How do you feel?"** (5 mood emojis `Rough..Great` + Energy slider `10–100%`) aur (2) **"Sleep"** (`4h–10h` range slider).
- **Kya NAHI karti:** Energy slider ki value database mein save nahi hoti (wo sirf local `useState(70)` mein rehti hai); Mood aur Sleep `onSelectMood` / `onChangeSleep` se DB mein save hote hain.
- **Kaun use karta hai:** `TodayView.tsx`.
- **Delete karne par:** `TodayView.tsx` mein Mood aur Sleep cards toot jayenge.

### 27. `src/components/widgets/TreeAndBreatheCards.tsx`
- **Location:** `komorebi-planner/src/components/widgets/TreeAndBreatheCards.tsx`
- **Kya karti hai:** 2 components export karti hai: `GrowingTreeCard` (XP aur level ke hisaab se `Seedling` se `Blossom Tree` tak SVG tree dikhata hai) aur `BreathingCard` (3.5s cycle mein `Breathe in / Hold / Breathe out` lotus animation).
- **Kya NAHI karti:** `BreathingCard` abhi kisi active tab mein import/render nahi kiya gaya hai; sirf `GrowingTreeCard` use ho raha hai.
- **Use karti hai:** `framer-motion`. **Kaun use karta hai:** `TodayView.tsx` (`GrowingTreeCard`).
- **Delete karne par:** `TodayView.tsx` mein Growing Tree card toot jayega.

---

## PART G: Feature Screens (6 Tabs)

### 28. `src/features/today/TodayView.tsx`
- **Location:** `komorebi-planner/src/features/today/TodayView.tsx`
- **Kya karti hai:** Default **Today** tab dikhati hai: `HeroScene`, `All / To do / Done` pastel Habit cards (`+15 XP` pop), **Evening Coding Only** card (`Full 45m` / `Low-Energy 20m`, Video Done, Notes, Code Typed), Today's Tasks checklist, `WaterGlassCard`, `MoodSleepCards`, aur `GrowingTreeCard`.
- **Kya NAHI karti:** Naya habit add karne ka form ya task delete button is view mein nahi hai (task delete `CalendarView` mein hai).
- **Use karti hai:** `date-fns`, `framer-motion`, `lucide-react`, `useAppDataStore.ts`, `HeroScene.tsx`, `WaterGlassCard.tsx`, `MoodSleepCards.tsx`, `TreeAndBreatheCards.tsx`, `models.ts`. **Kaun use karta hai:** `App.tsx`.
- **Delete karne par:** App kholte hi main `Today` tab toot jayega.

### 29. `src/features/calendar/CalendarView.tsx`
- **Location:** `komorebi-planner/src/features/calendar/CalendarView.tsx`
- **Kya karti hai:** **Calendar** tab dikhati hai: Left side mein `HeroCanvas` banner + **Month Grid** / **Tear-Off Day** toggle (kisi bhi date par sticky note pin karne ke saath), aur Right side mein chuni hui date ke tasks (add, toggle, delete), Evening Coding card, aur mini Focus Timer card.
- **Kya NAHI karti:** Day-view mein ghante-wise draggable time blocks nahi banati.
- **Use karti hai:** `date-fns`, `lucide-react`, `framer-motion`, `HeroCanvas.tsx`, `useAppDataStore.ts`, `models.ts`. **Kaun use karta hai:** `App.tsx`.
- **Delete karne par:** `Calendar` tab toot jayega.

### 30. `src/features/calendar/WeekDiaryView.tsx`
- **Location:** `komorebi-planner/src/features/calendar/WeekDiaryView.tsx`
- **Kya karti hai:** **Week** tab ko **open 2-page paper diary** ki tarah dikhati hai (Mon–Thu left page, Fri–Sun right page, Sunday par `"Revise & Rest"` badge, har din ke neeche quick task input, aur **Weekly Progress** bar).
- **Kya NAHI karti:** Tasks ko ek din se doosre din par drag-drop nahi karti.
- **Use karti hai:** `date-fns`, `lucide-react`, `useAppDataStore.ts`. **Kaun use karta hai:** `App.tsx`.
- **Delete karne par:** `Week` tab toot jayega.

### 31. `src/features/pinboard/PinboardView.tsx`
- **Location:** `komorebi-planner/src/features/pinboard/PinboardView.tsx`
- **Kya karti hai:** **Pinboard** tab mein cork-board background par draggable sticky notes (`framer-motion` `drag`) dikhati hai, jinhe edit, delete, color filter (`butter`, `sage`, `sky`, `blush`), aur search kar sakte hain.
- **Kya NAHI karti:** Note drag karne par uski nayi `x, y` position database mein save nahi hoti (refresh karne par grid order mein wapas aa jati hai).
- **Use karti hai:** `framer-motion`, `lucide-react`, `useAppDataStore.ts`, `models.ts`. **Kaun use karta hai:** `App.tsx`.
- **Delete karne par:** `Pinboard` tab toot jayega.

### 32. `src/features/focus/FocusDialView.tsx`
- **Location:** `komorebi-planner/src/features/focus/FocusDialView.tsx`
- **Kya karti hai:** **Focus** tab mein rotating SVG kitchen-timer dial (`1–60m` drag/tap), `15/25/45/60` presets, task selector, `Start/Pause/Reset`, aur **"Phone Picked Up"** 60-second mindfulness pause modal dikhati hai.
- **Kya NAHI karti:** Phone ke doosre apps (Instagram/YouTube) ko block nahi karti — sirf 60s ka pause aur urge log rakhti hai.
- **Use karti hai:** `lucide-react`, `useAppDataStore.ts`. **Kaun use karta hai:** `App.tsx`.
- **Delete karne par:** `Focus` tab toot jayega.

### 33. `src/features/study/StudyAndTrackerView.tsx`
- **Location:** `komorebi-planner/src/features/study/StudyAndTrackerView.tsx`
- **Kya karti hai:** **2027 Study** tab mein 3 sections dikhati hai: (1) 2027 Java Full Stack Roadmap + 1/7/30-day Revisions + English Optional Tag, (2) 5-Min Gradual Wake Ladder + Habits + Water/Mood/Sleep, aur (3) Manual Time Tracker (`Start Live`/`Stop Live` + manual add) + **Export to Excel** + Theme selector + JSON Backup / Clear Sample Data.
- **Kya NAHI karti:** Charts (bar/pie chart) aur JSON Import button abhi is screen mein nahi hain (sirf summary numbers aur JSON Export hai).
- **Use karti hai:** `lucide-react`, `useAppDataStore.ts`, `excelExport.ts`, `seedData.ts`, `models.ts`. **Kaun use karta hai:** `App.tsx`.
- **Delete karne par:** `2027 Study` tab toot jayega.
