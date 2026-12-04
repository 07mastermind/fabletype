# fabletype.studio — Type with Purpose

> High-performance, zero-latency typing studio combined with **The Magic Book**—an interactive 3D scholarly Computer Science curriculum, sub-frame pure TypeScript typing engine, and Monkeytype-fidelity smooth caret dynamics.

[![Live Site](https://img.shields.io/badge/Live-fabletype.studio-8b5cf6.svg)](https://fabletype.studio)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38b2ac.svg)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5-729b1b.svg)](https://vitest.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-black.svg)](https://threejs.org/)
[![Oxlint](https://img.shields.io/badge/Oxlint-1.81-orange.svg)](https://oxc.rs/)

🔗 **[Launch fabletype.studio](https://fabletype.studio)** &nbsp;|&nbsp; 💻 **[GitHub Repository](https://github.com/07mastermind/fabletype)**

---

## ⚡ Overview & Why I Built This

As a Computer Science student, I used to spend hours on typing websites chasing WPM by typing random, disconnected dictionary words. By the time I closed the tab, I had zero time left to revise my core CS subjects.

**fabletype.studio** was engineered to solve that exact problem—built for typists, engineers, and scholars who refuse to compromise between tactile typing performance and meaningful intellectual content.

The application pairs a sub-frame typing engine—running with zero React re-renders on keystrokes—with two signature experiences:
1. **🎯 Focus Mode ("Accuracy Will Dominate"):** Most typing tests reward fast, sloppy typing. In Focus Mode, a single typo halts the run immediately, training pure 100% muscle-memory precision.
2. **📖 The Magic Book:** A rich, interactive Computer Science curriculum rendered inside a custom 3D WebGL tome. Typists can practice standard competitive speed drills across curated corpora or master complex engineering topics across three untimed, in-depth tracks, plus a course of their own:
   - 📜 **JavaScript Under the Hood**: Engine architecture, event loops, V8 hidden classes, and closures.
   - 📐 **System Design**: Distributed consensus, caching topologies, message queues, and horizontal partitioning.
   - 🌳 **Data Structures & Algorithms**: Algorithmic complexity, tree balancing, dynamic programming, and graphs.
   - ✍️ In **My Course**, select **+ New lesson** to paste notes or load a `.txt` or `.md` file. Preview the note as one lesson or as shorter passages before saving. Select **Manage lessons** to edit, reorder, or delete lessons stored in your browser.

---

## 🏗️ Hybrid Architecture: React Shell + Imperative DOM Engine

Standard React state (`useState` per keystroke) triggers Virtual DOM diffing across hundreds of character nodes 10+ times per second at 100 WPM, introducing input lag and caret stutter. **fabletype.studio** separates UI state from the hot keystroke loop:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        REACT 19 APPLICATION SHELL                       │
│   TopBar • Theme/Language Modals • MagicBook Portal • ResultScreen      │
└───────────────────┬─────────────────────────────────┬───────────────────┘
                    │ Mounts Once                     │ Low-Frequency State
                    ▼                                 ▼
┌───────────────────────────────────────┐ ┌───────────────────────────────┐
│   IMPERATIVE VANILLA DOM HOT PATH     │ │   INTERACTIVE STUDIO EXTRAS   │
│ • Pure TS Engine (O(1) keystroke loop)│ │ • Three.js 60fps 3D Book Dive │
│ • 60fps rAF Caret (translate3d)       │ │ • Ref-Driven SVG Lamp Physics │
│ • Direct <letter> classList mutation  │ │ • Pointer Conic Spotlights    │
│ • Zero React re-renders while typing  │ │ • 2x Retina Canvas Screenshot │
└───────────────────────────────────────┘ └───────────────────────────────┘
```

---

## 🚀 Core Engineering Highlights

### 1. Sub-Frame Typing Engine (`< 16ms` Frame Budget)
Traditional web-based typing apps suffer from micro-stutter because triggering React state updates or Context providers on keydown introduces layout thrashing and garbage collection spikes.

- **Zero React State on Keystrokes:** React renders only the outer application scaffolding. The typing arena is managed directly by a pure TypeScript engine in `src/engine/` and `src/arena/`.
- **Single-Pass DOM Mounting:** Passage words and characters are mounted once into `<letter>` nodes grouped within `.word` containers (`Fira Code` with ligatures disabled). On every keydown, only the targeted character's class is mutated (`correct`, `incorrect`, `extra`).
- **N-Key Rollover Capture:** A hidden `<textarea>` captures raw keyboard events without console logging, intermediate math, or layout re-computation in the hot path.
- **Batched Metrics:** WPM, raw speed, consistency, and accuracy are calculated on a throttled 1-second interval or upon test completion, keeping the critical typing loop strictly $O(1)$.

### 2. Monkeytype-Grade Smooth Caret Dynamics
- **Continuous 60fps rAF Caret Chaser:** Completely removes CSS transitions so keystrokes never abort or restart velocity in Chromium. Uses frame-rate-independent exponential smoothing tuned to Monkeytype's exact 100ms medium feel:
  ```ts
  const factor = 1 - Math.exp(-dt / 22);
  currentX += (targetX - currentX) * factor;
  currentY += (targetY - currentY) * factor;
  caretEl.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
  ```
- **Strictly Solid While Typing:** Keystrokes activate `.is-typing` (`animation: none !important; opacity: 1 !important`), preventing mid-word blink flicker.
- **Idle Breathing Pulse:** After 800ms of inactivity, the caret smoothly resumes its soft sinusoidal breathing animation (`caretFlashSmooth 1s infinite`).
- **Fault-Tolerant Spacebar Advancement:**
  - Pressing `Space` with uncompleted or mistyped characters immediately commits the word (marking un-typed letters as missed/incorrect) and advances cleanly to the very first character of the next word.
  - Dynamically resyncs layout positions when extra characters are typed (e.g. smoothly jumping from `studyss` to `learn`).
- **Atomic Deletion:** Full `Ctrl + Backspace` / `Alt + Backspace` word deletion support with accurate character state reconciliation.

### 3. The Magic Book (Pure Three.js 60fps Entrance)
- **Procedural 3D Tome:** Built with Three.js (0.187), featuring realistic leather covers, gold corner brackets, embossed bookmark ribbons, and thick parchment page stacks.
- **Fanning Flyleaves:** 6 individual flyleaf pages fan outward along an exponential progressive curve as the book swings open.
- **CatmullRomCurve3 Crane Dive:** A continuous 3D camera spline arcs overhead and dives seamlessly into the open spread, transitioning from WebGL into the library UI without frame hitching or loading screens.
- **Pre-Warmed Assets & Memory Hygiene:** Textures, shader programs, and curriculum DOM views pre-warm behind the intro overlay so transitions happen in `0ms`. Explicit disposal cleans up geometries, materials, and WebGL contexts upon exit.

### 4. Untimed Curriculum & Gamified Progression
- **Stopwatch-Based Study:** Lessons in The Magic Book run in untimed mode, allowing typists to focus on deep conceptual reading, technical syntax, and cadence.
- **Unified Magic Book PB:** High scores are tracked through an isolated unified local key (`fabletype_magicbook_global_pb`), separate from standard timed mode personal bests.
- **PB-Gated Progression:** When completing a lesson, hitting `Enter` instantly advances to the next sequential chapter, celebrating record runs with confetti cannons.

### 5. Studio Modes, Telemetry & Interactive Desk Lamp Room
- **Competitive Time Modes:** Standard `15s`, `30s`, `60s`, `120s`, and custom duration tests styled with `JetBrains Mono` control pills and pointer-tracked conic spotlights.
- **Corpora Options:** Curated `english` and `english 10k` vocabularies with toggles for `@ punctuation` and `# numbers`.
- **Focus Mode ("Accuracy Will Dominate"):** A sticky zero-tolerance mode where any single mistake halts the test immediately, accompanied by a dynamic deadline-based PB Pace Caret (`12000 / WPM` ms per character) and fractured character animation.
- **Native 2x Retina Result Screenshots:** Post-test telemetry (`ResultScreen.tsx`) includes a zero-dependency HTML5 `<canvas>` compositor that serializes the live WPM chart and stats into a crisp PNG and copies it directly to the clipboard.
- **Interactive Desk Lamp & Fireflies Feedback Room:** Clicking `💬 feedback` on the front page opens a dark studio room (`FeedbackModal.tsx`). Pulling the physics-driven SVG lamp cord (`useRef` direct DOM path manipulation at 60fps) illuminates a warm light cone, spawns floating fireflies, and reveals a glassmorphic Web3Forms feedback card with strict keyboard isolation.
- **OLED & Daylight Themes:**
  1. `dark-husqy-purple`: Pure OLED `#000000` with high-blue electric violet accents.
  2. `dark-aesthetic-gold`: Pure OLED `#000000` with solar gold and warm amber highlights.
  3. `light-husqy-purple`: High-contrast daylight violet for brightly lit environments.
  4. `light-aesthetic-gold`: Soft parchment daylight gold with refined borders.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | [React 19](https://react.dev/) | Application layout, modals, routing, and overlay controls |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (Strict) | Fully typed state machines, zero `any`, rigorous interface contracts |
| **Bundler & Tooling** | [Vite 8](https://vitejs.dev/) | Sub-second HMR, Rollup vendor chunk-splitting (`vendor-three`, `vendor-chart`) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) | Design tokens, GPU-accelerated transforms, responsive glassmorphism |
| **Typography** | `Fira Code` & `JetBrains Mono` | Zero-ligature monospace arena words and crisp control pills |
| **3D Graphics** | [Three.js 0.187](https://threejs.org/) | Procedural 3D tome, fanning flyleaves, spline camera choreography |
| **Data Visualization** | [Chart.js 4](https://www.chartjs.org/) | Spline WPM/Raw/Burst curves, error overlays, PB indicator crowns |
| **Testing** | [Vitest 5](https://vitest.dev/) | 91 unit test suites covering engine, stats, caret physics, and course data |
| **Code Quality** | [Oxlint](https://oxc.rs/) | Rust-powered linting with zero warnings and strict React compiler hygiene |

---

## 📁 Project Structure

```text
fabletype/
├── public/
│   └── favicon.svg           # Custom anime falcon & open storybook SVG icon
├── src/
│   ├── arena/                # Imperative typing arena DOM controllers
│   │   ├── caret.ts          # Smooth caret physics, translate3d transforms, blink timers
│   │   └── controller.ts     # Event listeners, layout cache, line scrolling, PB pace
│   ├── assets/               # Selected production assets
│   │   ├── LogoMagicBook.png # Official fabletype brand logo
│   │   ├── wallpaper.png     # Magic Book library & 3D spread background
│   │   ├── magicwallpaper.jpg# Active lesson typing background
│   │   ├── javascript.png    # JavaScript course card illustration
│   │   ├── systemdesign.png  # System Design course card illustration
│   │   ├── dsa.png           # DSA course card illustration
│   │   └── my-course-cover.webp # Candlelit My Course card illustration
│   ├── components/           # React UI components
│   │   ├── BrandLogo.tsx     # Animated top-bar logo
│   │   ├── ControlPill.tsx   # Time mode, punctuation, number, and language pills
│   │   ├── CustomCourseCover.tsx # Displays the My Course cover image
│   │   ├── CustomCoursePanel.tsx # + New lesson and Manage lessons for adding, editing, reordering, and deleting local lessons
│   │   ├── CustomLessonEditor.tsx # Two-step lesson editor with split vs one-lesson preview
│   │   ├── CustomTimeModal.tsx # Custom duration test configuration modal
│   │   ├── FeedbackModal.tsx # Interactive SVG Desk Lamp & Fireflies Web3Forms room
│   │   ├── FocusFailOverlay.tsx# Focus mode fracture transition overlay
│   │   ├── LanguageModal.tsx # Vocabulary selector modal
│   │   ├── MagicBook.tsx     # The Magic Book curriculum portal & course viewer
│   │   ├── MagicBookCinematic.tsx # Three.js 60fps 3D book-opening sequence
│   │   ├── ResultScreen.tsx  # Post-test Chart.js telemetry, stats, and 2x PNG screenshot
│   │   ├── ThemeModal.tsx    # Theme selection modal
│   │   ├── TopBar.tsx        # Navigation header with mode and drawer triggers
│   │   └── TypingArena.tsx   # React mount container for the imperative engine
│   ├── constants/            # Application constants
│   │   ├── modes.ts          # Time mode definitions & defaults
│   │   └── theme.ts          # Color theme tokens & metadata
│   ├── data/                 # Course curricula & lesson definitions
│   │   ├── magicBookData.ts  # Full JavaScript, System Design, and DSA lessons
│   │   └── customCourse.ts   # My Course text cleaning, chunking, and browser storage
│   ├── engine/               # Pure TypeScript typing engine (zero React dependencies)
│   │   ├── engine.ts         # State transitions, feedKey, feedSpace, backspace
│   │   ├── focusMode.ts      # Instant-failure logic for Focus Mode
│   │   ├── stats.ts          # Monkeytype-exact WPM, raw, accuracy, and consistency math
│   │   ├── types.ts          # Engine state, test results, and char slot types
│   │   ├── wpm.ts            # Timing helpers and PB pace step calculations
│   │   └── __tests__/        # Vitest test suites (engine, stats, focus mode, caret)
│   ├── utils/                # Utility helpers
│   │   ├── capsLock.ts       # Imperative CapsLock detector
│   │   ├── cinematicAssets.ts# Three.js texture pre-warming and material generators
│   │   └── spotlight.ts      # Interactive border glow and cursor spotlight effects
│   ├── wordlists.ts          # Embedded English and English 10k corpora
│   ├── index.css             # Tailwind 4 directives, CSS variables, and keyframe animations
│   ├── App.tsx               # Root component, view routing, and background pre-warming
│   └── main.tsx              # React DOM entry point
├── index.html                # HTML template with custom favicon, fonts, and meta tags
├── vite.config.ts            # Vite configuration with vendor chunk-splitting
└── package.json
```

---

## 🚦 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation

Clone the repository and install dependencies:

```bash
git clone [https://github.com/07mastermind/fabletype.git](https://github.com/07mastermind/fabletype.git)
cd fabletype
npm install
```

### Development Server

Start Vite with hot module replacement:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🧪 Verification & Quality Checks

Run the complete test suite, linter, and production build checks:

```bash
# Typecheck + Vitest unit test suite (91 passing tests)
npm run check

# Fast Rust-based Oxlint check (0 errors, 0 warnings)
npm run lint

# Production build bundle check with Rollup chunk splitting
npm run build

# Preview production build locally
npm run preview
```

---

## 🎨 Themes

Fabletype provides tailored OLED black and daylight palettes:
- `dark-husqy-purple`: Pure OLED `#000000` base with high-saturation electric violet.
- `dark-aesthetic-gold`: Pure OLED `#000000` base with solar gold accents.
- `light-husqy-purple`: Daylight-ready lavender and indigo contrast.
- `light-aesthetic-gold`: Daylight-ready warm ivory and gold borders.

---

## 👤 Author

**Mohammed Imran** ([@07mastermind](https://github.com/07mastermind))
- 🌐 **Live App:** [https://fabletype.studio](https://fabletype.studio)
- 💻 **GitHub:** [https://github.com/07mastermind](https://github.com/07mastermind)

---

## 📄 License

MIT License. Designed and engineered for high-performance web typing experiences.
