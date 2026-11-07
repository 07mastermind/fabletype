# AGENTS.md

Project: falcontype.studio — Ultra-fast Monkeytype-style typing web app with "The Magic Book" multi-subject lessons and "Falcon" AI tutor. Stack: React + TypeScript (strict) + Vite + Tailwind + Vitest.

## Top priority: typing feel
Every keystroke must feel instant and smooth. If speed conflicts with convenience or clean abstractions, speed wins.

## Keystroke path
- The typing engine is plain TypeScript in `src/engine/` with no React imports. Pure functions, unit-tested with Vitest (WPM, accuracy, backspace, mistakes).
- Never use React state or context for per-keystroke data. React only renders the page around the engine.
- Render the text once as per-character spans (`<letter>` inside `.word`). On each key, change only the class of the affected characters. Never re-render the text list.
- Show 3 lines locked in height and scroll smoothly by line (125ms margin transition before removing old top-line DOM nodes).
- Move the caret and PB pace caret with `transform: translate3d()`, never `left`/`top`. Cache character positions; read layout once, then write.
- Caret defaults: `smooth caret animation: on` (85ms glide) and `cursor blinking: expand` (idle vertical `scaleY(0)` to `scaleY(1)` center pulse; solid `scaleY(1)` while actively typing).
- One keydown/input listener via a hidden `<textarea>` for N-key rollover. No `console.log`, network calls, React state updates or stats math inside it.
- Refresh the WPM display about once per second.
- No shadows, blur or long transitions on the text area. Color changes are instant. Use a preloaded or system monospace font.

## Locked UI & Product Rules
- Top Fixed Bar order: Left (`Logo: falcontype` -> `Theme` -> `Focus Mode` -> `Speaker`), Right (`The Magic Book` -> `Profile`).
- Themes array order (dark first):
  1. `dark-husqy-purple` (OLED black `#000000` with high blue concentration electric indigo/violet)
  2. `dark-aesthetic-gold` (OLED black `#000000` with high yellow concentration solar gold)
  3. `light-husqy-purple` (Blue-rich daylight purple)
  4. `light-aesthetic-gold` (Yellow-rich daylight gold)
- Interactive buttons/pills in the top bar have a 1px accent border with a soft outer glow shade on hover/active.
- Homepage controls: Time mode only (`15`, `30`, `60`, `120`), `@ punctuation`, `# numbers`, and language selector. Zero footer links, zero ads.
- Focus Mode ("Accuracy Will Dominate"): Sticky user toggle (never turns off automatically after a test). Enables 1-mistake instant test end + deadline-based PB Pace Caret (`12000 / WPM` ms per char).
- Focus Mode Mistake Transition: On a mistake, the expected letter zooms to medium size in the center, fractures/breaks from the center, and dissolves into the standard result screen.
- Result Screen: Matches Monkeytype's layout (Left: WPM + Accuracy; Center: Chart.js smooth tension `0.5` curve with centered `PB` badge; Below: human-friendly stats, input history highlighting the exact mistake diff, Screenshot button, and a 1-line Falcon insight). Watermark reads `username | date | falcontype.studio`.

## Load and UI
- The typing page is the front page: keep its bundle minimal.
- Lazy-load everything else (The Magic Book, Falcon drawer, auth) with dynamic `import()`. Prefetch lessons on hover.
- Save results in the background after a test, local first.
- Animate only `transform` and `opacity`, under 200 ms.

## Performance budget
- Key press to painted update within one frame (~16 ms) at 4x CPU throttle.
- Keep a dev-only latency counter (keydown to next frame).
- After touching the typing path, confirm in React Profiler that the text does not re-render per key.

## Workflow
- For a new feature, post a short plan and wait for approval. Small fixes: just do them.
- Before saying done, run `npm run check` (typecheck + lint + tests) and fix every failure. Create the script first if it is missing.
- No new dependencies without asking. Never invent APIs; check installed types or docs.
- No `any`. Keep changes small and explain them in 3 lines.
