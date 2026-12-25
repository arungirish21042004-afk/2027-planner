# GUIDE 1: BIG PICTURE (Poore Project Ka Bada Naksha)

Namaste Arun! Main tumhara coding teacher hoon. Tum abhi HTML seekh rahe ho, isliye main har cheez **bilkul zero se, simple Hinglish** mein aur **real-life examples** ke saath samjhaunga.

Is guide mein hum sirf **badi picture** samjhenge — ki ye app kya karta hai, kaun-kaun si technologies use hui hain, folder structure kaisa hai, aur saare parts aapas mein kaise jude hain.

---

## 1. Ye App ("Komorebi — 2027 Quiet Planner") Kya Karta Hai?

Ye ek **Personal Planner + 2027 Study Tracker** web app hai jo **Phone aur Laptop dono** par chalta hai, aur **bina internet (offline)** bhi kaam karta hai. Ismein koi login ya server nahi hai — tumhara saara data tumhare hi browser ke andar save rehta hai.

App kholte hi upar (Desktop) ya neeche (Mobile) **6 tabs** milte hain, jinse user ye sab kar sakta hai:

1. **Today (`TodayView.tsx`)**
   - **Animated Nature Scene (`HeroScene.tsx`)**: Upar ek illustrated scene dikhta hai jo **Morning, Day, Evening, Night** aur **5 themes** (*Meadow, Koi Pond, Coral Reef, Night Sky, Winter Village*) ke hisaab se rang aur artwork badalta hai.
   - **Habits**: Chhote pastel cards (`Wake on Ladder`, `Evening Coding Block`, `2.5L Water`, `Phone-Free 22:00`). Tick karne par streak badhta hai, `+15 XP` milta hai, aur hero scene mein ek phool/lotus/pearl/star bloom hota hai. `All / To do / Done` filters bhi hain.
   - **Evening Coding Card (20:45–22:00)**: Tumhara current Java Full Stack module (jaise *January: HTML Foundations*), video number, **Full Video (45m)** vs **Low-Energy (20m)** toggle, `Video Done (+25 XP)`, `Notes`, aur `Code Typed` buttons.
   - **Today's Tasks**: Aaj ke tasks tick karne aur `+ Add task...` se naya task jodne ke liye.
   - **Drink Water Glass**: Animated glass jisme `+ Pour a glass` (+250ml) aur `-` (undo) buttons hain.
   - **How do you feel? & Sleep**: 5 mood emojis (*Rough* se *Great*), energy slider (10–100%), aur sleep slider (`4h–10h`).
   - **Growing Tree**: XP aur level ke hisaab se `Seedling` se `Blossom Tree` tak badhne wala paudha.

2. **Calendar (`CalendarView.tsx`)**
   - **Month Grid**: Poora mahina dikhta hai. Har date par us din ke tasks aur pinned sticky notes ki jhalak dikhti hai.
   - **Tear-Off Day**: Ek click mein calendar **faadne wale paper page** jaisa dikhne lagta hai jahan tum kisi bhi date par yellow sticky note pin kar sakte ho.
   - **Right Side Panel**: Chuni hui date ke tasks add/complete/delete karna, Evening Coding card, aur chhota Focus Timer (`Start` / `Pause`).

3. **Week (`WeekDiaryView.tsx`)**
   - **Open Paper Diary**: Left page par Mon–Thu, right page par Fri–Sun. Har din ke neeche quick task add karne ka box aur neeche **Weekly Progress bar** dikhta hai.

4. **Pinboard (`PinboardView.tsx`)**
   - **Cork Board**: Asli notice board jaisa view jahan tum **Yellow, Green, Blue, Pink** rang ke sticky notes chipka sakte ho, unhe **drag karke hila sakte ho**, text edit kar sakte ho, color se filter ya search kar sakte ho.

5. **Focus (`FocusDialView.tsx`)**
   - **Kitchen-Timer Dial**: Ghumne wala gol dial jise mouse ya ungli se drag karke `1–60` minute set kar sakte ho (`15m`, `25m`, `45m`, `60m` presets bhi hain).
   - **Working on**: Timer ko kisi task se link kar sakte ho. Timer khatam hone par session automatically **Time Tracker** mein save ho jata hai aur `+20 XP` milta hai.
   - **Phone Picked Up**: Agar padhai ke beech phone uthane ka mann kare, toh ye button dabao — **60-second ka pause** aata hai taaki tum urge control kar sako.

6. **2027 Study (`StudyAndTrackerView.tsx`)**
   - **2027 Java Full Stack Roadmap**: Jan (*HTML Foundations*) se Dec (*Final Full-Stack Project*) tak 8 modules, har module ke total videos edit karne ka option.
   - **1 / 7 / 30 Day Revisions**: Jab bhi tum koi video complete karte ho, 1, 7, aur 30 din baad ki revision entries apne aap ban jati hain.
   - **English Practice (Optional Tag)**: `Done Today` ya `Skipped` mark karne ke liye (coding streak par iska asar nahi padta).
   - **5-Min Gradual Wake Ladder**: `7:30 -> 7:00` pahunchne ke liye 5 successful dino ka tracker.
   - **Time Tracker & Excel Export**: `Study, Work, Reels, YouTube, Movies, Break, Other` ke liye live `Start/Stop` ya manual entry, aur **Export to Excel** button jo `.xlsx` file download karta hai.
   - **Theme & Data**: Theme badalna, **JSON Backup** download karna, ya **Clear Sample Data** karna.

---

## 2. Har Technology Kya Hai, Kyun Use Hui (Real-Life Example Ke Saath)

| Technology | Ye Kya Hai? | Kyun Use Hui? | Real-Life Example |
| :--- | :--- | :--- | :--- |
| **HTML (`index.html`)** | Web page ka dhancha (skeleton) | Browser ko batane ke liye ki page ka title, icon, fonts aur `#root` dabba kahan hai. | Ghar ki **eent aur deewar** (structure). |
| **CSS & CSS Variables (`tokens.css`, `global.css`)** | Styling aur rang-roop | 5 themes aur Morning/Day/Evening/Night ke rang ek jagah se badalne ke liye. | Ghar ka **paint aur lighting**. |
| **Tailwind CSS v4** | Utility-first CSS classes (`p-4`, `flex`, `rounded-xl`) | Bina alag-alag CSS files likhe tezi se responsive mobile/desktop design banane ke liye. | **Ready-made furniture** jo seedhe kamre mein fit ho jaye. |
| **TypeScript (`.ts`, `.tsx`)** | JavaScript + Strict Types | Galtiyan (jaise galat naam ya missing field) code chalane se *pehle* hi pakadne ke liye. | **Spell-checker** jo likhte waqt hi galti bata de. |
| **React 18** | UI banane ki library (Components) | Screen ko chhote-chhote reusable hisson (`WaterGlassCard`, `HeroScene`) mein todne ke liye. | **Lego blocks** jinhe jodkar poora model banta hai. |
| **Vite 6 (`vite.config.ts`)** | Super-fast build tool & dev server | Code save karte hi browser turant refresh (HMR) karne aur production bundle banane ke liye. | **Smart kitchen** jahan sab turant ready ho jata hai. |
| **vite-plugin-pwa** | Progressive Web App plugin | App ko phone/laptop par **Install** karne layak aur **offline** chalne layak banane ke liye. | Website ko **mobile app** bana dena. |
| **Zustand (`useAppDataStore.ts`)** | State Management | Poore app ka live data (tasks, timer, XP) ek jagah rakhne ke liye taaki sab tabs sync rahein. | Office ka **central notice board** jahan se har koi latest info padhta hai. |
| **Dexie (IndexedDB)** | Browser ke andar database wrapper | Data ko browser mein permanently save rakhne ke liye taaki refresh karne par bhi gayab na ho. | Ghar ki **almari / locker** jisme saman surakshit rehta hai. |
| **Framer Motion** | Animation library | Smooth page transitions, phoolon ka khilna, water level badhna, aur sticky notes drag karne ke liye. | **Smooth door hinges** jo jhatke se nahi, pyaar se khulte hain. |
| **Lucide React** | Clean icons library | Calendar, Check, Trash, Sun, Moon jaise crisp icons ke liye. | Road ke **clear signboards**. |
| **date-fns** | Date helper library | Mahine ke din nikalna, kal/parso ki date jodna, aur dates format (`yyyy-MM-dd`) karne ke liye. | **Pocket calendar calculator**. |
| **ExcelJS (`excelExport.ts`)** | Excel (`.xlsx`) file generator | Time Tracker ka data 2 sheets (*Time Entries* aur *Summary*) mein Excel file banakar download karne ke liye. | **Accountant** jo register se Excel sheet bana de. |
| **SVG + HTML5 Canvas** | Vector graphics + Drawing board | Cottage, boat, tree, water glass (SVG) aur tairti hui Koi machhliyan/particles (Canvas) banane ke liye. | **Drawing book + animated aquarium**. |

---

## 3. Poora Folder Tree (Sirf Asli Files Jo Project Mein Hain)

```text
komorebi-planner/
├── .gitignore                          # Git ko batata hai ki node_modules/ aur dist/ upload na kare
├── index.html                          # Main HTML page (fonts + <div id="root">)
├── package.json                        # Project ka naam, scripts (dev/build) aur saare libraries ki list
├── package-lock.json                   # Installed packages ke exact versions ka lock record
├── tsconfig.json                       # TypeScript ke strict rules
├── tsconfig.tsbuildinfo                # TypeScript ki fast build cache file
├── vite.config.ts                      # Vite + Tailwind + PWA setup
├── public/
│   ├── manifest.webmanifest            # Phone/Laptop par app install karne ki detail (naam, icon, rang)
│   └── icons/
│       └── komorebi-logo.svg           # Komorebi ka original leaf+sun logo
└── src/
    ├── main.tsx                        # React ko index.html ke #root mein start karta hai
    ├── App.tsx                         # Top header, 6 tabs, Mobile bottom nav, aur screen switcher
    ├── styles/
    │   ├── tokens.css                  # 5 themes × 4 times of day ke CSS color variables
    │   └── global.css                  # Tailwind import, fonts, paper-card class, safe-area rules
    ├── domain/
    │   ├── models.ts                   # Har cheez ka TypeScript naksha (Task, Habit, StickyNote, etc.)
    │   └── seedData.ts                 # Pehli baar app kholne par Arun ka 2027 sample data
    ├── repositories/
    │   ├── interfaces.ts               # Storage ke rules (IPlannerRepository + future bridges)
    │   ├── dexieDb.ts                  # IndexedDB database tables ki definition
    │   ├── dexieRepository.ts          # IndexedDB mein data read/write karne ka asli code
    │   └── index.ts                    # Active repository export karta hai (plannerRepo)
    ├── store/
    │   ├── useAppDataStore.ts          # Main Zustand store (asli data + actions + Focus timer)
    │   └── usePlannerStore.ts          # Step 2 ka purana UI-only store (abhi active app ise use nahi karta)
    ├── services/
    │   └── excelExport.ts              # Time entries ko .xlsx Excel file mein export karta hai
    ├── components/
    │   ├── layout/
    │   │   └── AppShell.tsx            # Step 2 ka purana layout shell (abhi App.tsx apna layout khud banata hai)
    │   ├── scene/
    │   │   ├── HeroScene.tsx           # Active Storybook Hero (SVG scenes + Canvas overlay + Sky/Theme bar)
    │   │   └── HeroCanvas.tsx          # Calendar banner ke andar use hone wala simple canvas scene
    │   └── widgets/
    │       ├── WaterGlassCard.tsx      # Animated paani ka glass (pour + ice cubes + undo)
    │       ├── MoodSleepCards.tsx      # Mood emojis + Energy slider + Sleep slider
    │       └── TreeAndBreatheCards.tsx # Growing Tree card (TodayView mein) + BreathingCard (defined hai)
    └── features/
        ├── today/
        │   └── TodayView.tsx           # Tab 1: Hero + Habits + Evening Coding + Tasks + Water/Mood/Tree
        ├── calendar/
        │   ├── CalendarView.tsx        # Tab 2: Month Grid / Tear-Off Day + Today sidebar
        │   └── WeekDiaryView.tsx       # Tab 3: Open 2-page paper diary
        ├── pinboard/
        │   └── PinboardView.tsx        # Tab 4: Cork board + draggable sticky notes
        ├── focus/
        │   └── FocusDialView.tsx       # Tab 5: Rotating kitchen dial + Phone Picked Up 60s pause
        └── study/
            └── StudyAndTrackerView.tsx # Tab 6: 2027 Roadmap, Wake Ladder, Habits, Water, Time Tracker & Excel
```

---

## 4. Architecture Diagram (UI, State, Data, Storage Kaise Jude Hain)

Socho ki app ek **restaurant** ki tarah kaam karta hai:
- **UI (Waiter / Menu)**: Jo screen par dikhta hai aur user clicks leta hai.
- **State (`useAppDataStore`)**: Kitchen ka order board — jo turant screen update karta hai.
- **Repository (`interfaces.ts` → `dexieRepository.ts`)**: Store manager — UI ko pata nahi hota ki data IndexedDB mein ja raha hai ya kal ko kisi server par jayega.
- **Storage (`dexieDb.ts` / IndexedDB)**: Asli godown jahan data permanently save rehta hai.

```mermaid
flowchart TB
    User([User: Click / Tap / Type]) --> UI

    subgraph UI["UI Layer (React Components & Features)"]
        App["App.tsx (Top Bar + Mobile Bottom Nav)"]
        Tabs["TodayView | CalendarView | WeekDiaryView | PinboardView | FocusDialView | StudyAndTrackerView"]
        Widgets["HeroScene | HeroCanvas | WaterGlassCard | MoodSleepCards | GrowingTreeCard"]
    end

    UI -->|"Actions call karta hai (e.g. addTask, toggleHabit)"| Store["State Layer: useAppDataStore (Zustand)"]
    Store -->|"Live state screen par bhejta hai"| UI

    Store -->|"IPlannerRepository interface ke through"| Repo["Repository Layer: dexieRepository.ts"]
    Repo -->|"Read / Write Tables"| DB[("Storage: dexieDb.ts (Browser IndexedDB)")]

    Store -->|"TimeEntry array bhejta hai"| Services["Services: excelExport.ts (ExcelJS)"]
    Services -->|"Download .xlsx"| User
```

**Iska sabse bada fayda:** Kal ko agar tum is app mein **backend server** lagana chaho, toh tumhe UI (`TodayView`, `CalendarView`, etc.) ko chhoona bhi nahi padega — bas `IPlannerRepository` ka ek naya server implementation banana hoga!
