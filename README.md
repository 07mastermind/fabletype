# fabletype.studio — Type with Purpose

> High-performance, zero-latency typing studio combined with **The Magic Book**—an interactive 3D scholarly Computer Science curriculum, sub-frame pure TypeScript typing engine, and Monkeytype-fidelity smooth caret dynamics.

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38b2ac.svg)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5-729b1b.svg)](https://vitest.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-black.svg)](https://threejs.org/)
[![Oxlint](https://img.shields.io/badge/Oxlint-1.81-orange.svg)](https://oxc.rs/)

---

## ⚡ Overview

**fabletype.studio** is built for typists, engineers, and scholars who refuse to compromise between tactile typing performance and meaningful intellectual content.

The application pairs a sub-frame typing engine—running with zero React re-renders on keystrokes—with **The Magic Book**: a rich, interactive Computer Science curriculum rendered inside a custom 3D WebGL tome. Typists can practice standard competitive speed drills across curated corpora or master complex engineering topics across four untimed, in-depth tracks:
- 📜 **JavaScript Under the Hood**: Engine architecture, event loops, V8 hidden classes, and closures.
- 📐 **System Design**: Distributed consensus, caching topologies, message queues, and horizontal partitioning.
- 🌳 **Data Structures & Algorithms**: Algorithmic complexity, tree balancing, dynamic programming, and graphs.
- 🧠 **GenAI**: Attention mechanisms, transformer layers, embeddings, and KV-cache optimizations.

---

## 🚀 Core Engineering Highlights

### 1. Sub-Frame Typing Engine (`< 16ms` Frame Budget)
Traditional web-based typing apps suffer from micro-stutter because triggering React state updates or Context providers on keydown introduces layout thrashing and garbage collection spikes.

- **Zero React State on Keystrokes:** React renders only the outer application scaffolding. The typing arena is managed directly by a pure TypeScript engine in `src/engine/` and `src/arena/`.
- **Single-Pass DOM Mounting:** Passage words and characters are mounted once into `<letter>` nodes grouped within `.word` containers. On every keydown, only the targeted character's class is mutated (`correct`, `incorrect`, `extra`).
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
- **CatmullRomCurve3 Crane Dive:** A continuous 3D camera spline arcs overhead and dives seamlessly into the open spread, transitioning from WebGL into the library UI without frame hitching.
- **Pre-Warmed Assets & Memory Hygiene:** Textures and shader programs pre-warm inside `requestIdleCallback` after initial homepage mount. Explicit disposal cleans up geometries, materials, and WebGL contexts upon exit.

### 4. Untimed Curriculum & Gamified Progression
- **Stopwatch-Based Study:** Lessons in The Magic Book run in untimed mode, allowing typists to focus on deep conceptual reading, technical syntax, and cadence.
- **Unified Magic Book PB:** High scores are tracked through an isolated unified local key (`fabletype_magicbook_global_pb`), separate from standard timed mode personal bests.
- **PB-Gated Progression:** When completing a lesson, hitting `Enter` instantly advances to the next sequential chapter, celebrating record runs with confetti cannons.

### 5. Studio Modes & Visual Themes
- **Competitive Time Modes:** Standard `15s`, `30s`, `60s`, `120s`, and custom duration tests.
- **Corpora Options:** Curated `english` and `english 10k` vocabularies with toggles for `@ punctuation` and `# numbers`.
- **Focus Mode ("Accuracy Will Dominate"):** A sticky zero-tolerance mode where any single mistake halts the test immediately, accompanied by a dynamic deadline-based PB Pace Caret (`12000 / WPM` ms per character) and fractured character animation.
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
| **3D Graphics** | [Three.js 0.187](https://threejs.org/) | Procedural 3D tome, fanning flyleaves, spline camera choreography |
| **Data Visualization** | [Chart.js 4](https://www.chartjs.org/) | Spline WPM/Raw/Burst curves, error overlays, PB indicator crowns |
| **Testing** | [Vitest 5](https://vitest.dev/) | 91 unit test suites covering engine, stats, caret physics, and course data |
| **Code Quality** | [Oxlint](https://oxc.rs/) | Rust-powered linting with zero warnings and strict React compiler hygiene |

---

## 📁 Project Structure

```
falcontype/
├── public/
│   └── favicon.svg           # Custom anime falcon & open storybook SVG icon
├── src/
│   ├── arena/                # Imperative typing arena DOM controllers
│   │   ├── caret.ts          # Smooth caret physics, translate3d transforms, blink timers
│   │   └── controller.ts     # Event listeners, layout cache, line scrolling, PB pace
│   ├── assets/               # Curated production assets (strictly 7 files)
│   │   ├── LogoMagicBook.png # Official fabletype brand logo
│   │   ├── wallpaper.png     # Magic Book library & 3D spread background
│   │   ├── magicwallpaper.jpg# Active lesson typing background
│   │   ├── javascript.png    # JavaScript course card illustration
│   │   ├── systemdesign.png  # System Design course card illustration
│   │   ├── dsa.png           # DSA course card illustration
│   │   └── genai.png         # GenAI course card illustration
│   ├── components/           # React UI components
│   │   ├── BrandLogo.tsx     # Animated top-bar logo
│   │   ├── ControlPill.tsx   # Time mode, punctuation, number, and language pills
│   │   ├── CustomTimeModal.tsx # Custom duration test configuration modal
│   │   ├── FocusFailOverlay.tsx# Focus mode fracture transition overlay
│   │   ├── LanguageModal.tsx # Vocabulary selector modal
│   │   ├── MagicBook.tsx     # The Magic Book curriculum portal & course viewer
│   │   ├── MagicBookCinematic.tsx # Three.js 60fps 3D book-opening sequence
│   │   ├── ResultScreen.tsx  # Post-test Chart.js telemetry, stats, and diff viewer
│   │   ├── ThemeModal.tsx    # Theme selection modal
│   │   ├── TopBar.tsx        # Navigation header with mode and drawer triggers
│   │   └── TypingArena.tsx   # React mount container for the imperative engine
│   ├── constants/            # Application constants
│   │   ├── modes.ts          # Time mode definitions & defaults
│   │   └── theme.ts          # Color theme tokens & metadata
│   ├── data/                 # Course curricula & lesson definitions
│   │   └── magicBookData.ts  # Full JavaScript, System Design, DSA, and GenAI lessons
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
├── index.html                # HTML template with custom favicon and meta tags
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
git clone https://github.com/your-username/falcontype.git
cd falcontype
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

## 📄 License

MIT License. Designed and engineered for high-performance web typing experiences.
