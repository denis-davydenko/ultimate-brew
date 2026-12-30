# Ultimate Brew - Project Context

## Quick Reference
- **What**: PWA for timing V60 coffee brewing with step-by-step recipes
- **Stack**: TypeScript, Svelte 5, Vite 8, Howler.js, Workbox PWA
- **Node**: >=22.22.1 (engines), package manager: pnpm 12
- **Version**: 2.0.0

## Project Structure
```
src/
├── app/
│   ├── App.svelte         # Root component
│   ├── recipes.ts         # Recipe definitions
│   ├── consts.ts          # Constants (keys, defaults, placeholders)
│   ├── store/             # Svelte stores (state management)
│   └── utils/             # Helpers (audio, timer, storage, wakeLock)
├── css/                   # PostCSS styles
├── sw.ts                  # Service worker source
└── assets/                # Icons, fonts
```

## Commands
- `pnpm dev` - Dev server (SW enabled)
- `pnpm build` - Production build
- `pnpm preview` - Preview production build
- `pnpm lint` - ESLint check
- `pnpm format:check` - Prettier check
- `pnpm check` - Strict TypeScript and Svelte diagnostics
- `pnpm test` - Timer, settings and Wake Lock tests
- `pnpm verify` - lint, format check, types and unit tests
- `pnpm test:e2e` - Production build + preview + Chromium e2e smoke test

## Netlify Skills
Netlify agent skills (config, deploy, frameworks, caching) are vendored in `.agents/skills/` - read them when touching `netlify.toml`, deploys, or caching/headers. Refresh with `npx @netlify/skills@latest check`.

---

## State Management

### Store Architecture
```
┌─────────────────┐     ┌──────────────────┐
│  recipeStore    │────▶│    stepsStore    │
│ (selectedRecipe)│     │ (derived steps)  │
└─────────────────┘     └──────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐     ┌──────────────────┐
│ settingsStore   │────▶│  brewingState    │
│ (coffee, water) │     │ (timer, amounts) │
└─────────────────┘     └──────────────────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │   appState       │
                        │ (idle/brewing)   │
                        └──────────────────┘
```

### Store Details

| Store | Type | Purpose | Persisted |
|-------|------|---------|-----------|
| `recipeStore` | writable + derived | Selected recipe ID → full recipe object | localStorage |
| `settingsStore` | writable (custom) | Coffee/water amounts, auto-calculates via ratio | localStorage |
| `stepsStore` | derived | Computes step amounts from recipe + settings | No |
| `brewingState` | derived | Timer state, elapsed time, current amounts | No |
| `appState` | writable (custom) | App mode: `idle` or `brewing` | No |

### Key Pattern: Derived Steps
Steps are **computed** from `selectedRecipe` + `settings`. Each step's `valuePercentOnStep` is multiplied by total water to get actual amounts. Never mutate steps directly - update recipe or settings instead.

```js
// stepsStore.ts - water amount calculation
const amount = (step.valuePercentOnStep / 100) * $settings.water;
```

### Step Index Triggers Audio
When `activeStepIndex` changes, it automatically calls `playSound()` to notify user of step transitions.

---

## Audio System (Howler.js)

### Why Howler
Browser audio APIs are inconsistent across devices. Howler handles:
- iOS Safari autoplay restrictions
- Audio context suspension/resumption
- Format fallbacks (webm → mp3)

### Audio Flow (`src/app/utils/audio.ts`)
1. **Lazy init**: Sound not loaded until first `playSound()` call
2. **Context check**: Before playing, checks if `Howler.ctx` is suspended/interrupted
3. **Resume if needed**: Calls `Howler.ctx.resume()` then plays
4. **Visibility handling**: Stops sound when tab hidden

### Audio Files
- Located in `/public/` as `bing.webm` and `bing.mp3`
- Webm preferred, mp3 as fallback

### Key Code Pattern
```js
const isHowlerPaused = Howler.ctx &&
  (Howler.ctx.state === 'suspended' || Howler.ctx.state === 'interrupted');
if (isHowlerPaused) {
  Howler.ctx.resume().then(() => play());
}
```

---

## PWA / Service Worker

### Configuration (`vite.config.ts`)
- **Strategy**: `injectManifest` builds the custom worker at `src/sw.ts`.
- **Production**: `injectRegister: 'inline'` puts registration in the HTML. The worker takes control on activation without reloading open pages.
- **Dev mode**: `devOptions.enabled: true` registers a module worker (`devOptions.type: 'module'`).

### Precaching
- The production precache contains `index.html`, the web manifest, hashed JS, CSS and local IBM Plex WOFF2 fonts, the shipped PNG icons, and both audio files.
- Workbox's precache route resolves `/` to the cached `index.html` through its directory-index matching.
- The worker calls `cleanupOutdatedCaches()` to remove obsolete Workbox precaches. User settings stay in localStorage.
- Test production precaching with `pnpm build && pnpm preview` in a clean browser profile.

### Wake Lock (`src/app/utils/wakeLock.ts`)
Separate from SW - prevents screen from sleeping during active brew:
```js
wakeLock = await navigator.wakeLock.request('screen');
```
Request on brew start, release on brew end/stop.

---

## Coffee Brewing Domain

### Recipe Structure (`src/app/recipes.ts`)
```js
{
  id: 1,
  name: 'The Ultimate V60',
  ratio: 1 / 16.666667,        // Coffee-to-water ratio
  steps: [
    {
      message: 'Pour ${amount}g...',  // ${amount} replaced with calculated value
      description: null,               // Optional extra info
      duration: 5,                     // Seconds for this step
      valuePercentOnStep: 12           // % of total water for this step
    }
  ]
}
```

### Step Types (by `valuePercentOnStep`)
- **Pour step**: `valuePercentOnStep > 0` - user pours water
- **Wait step**: `valuePercentOnStep = 0` - pause, swirl, or wait

### Scaling Logic
Water amounts are percentages. When user sets 300ml total water and step has `valuePercentOnStep: 20`, that step = 60ml.

---

## Development Workflow

### Code Quality
- **Lint**: ESLint 10 + eslint-plugin-svelte
- **Format**: Prettier with svelte plugin
- **Hooks**: Husky pre-commit runs lint-staged; pre-push runs `pnpm verify`
- **CI**: GitHub Actions runs `pnpm verify` and `pnpm test:e2e` on PRs and pushes to master

### Adding a Recipe
1. Open `src/app/recipes.ts`
2. Add new object to `RECIPES` array with unique `id`
3. Define `ratio` as `1 / X` (e.g., `1 / 15` for 1:15)
4. Add steps - ensure `valuePercentOnStep` values sum to 100

### Testing Changes
Run `pnpm verify` for lint, formatting, types and unit tests. Run `pnpm test:e2e` to build, preview and exercise both recipes with a virtual browser clock; Playwright stops the preview automatically. If Chromium or its system dependencies are missing, run `pnpm exec playwright install --with-deps chromium` once.

The e2e smoke jumps between step boundaries and verifies cancel, restart and completion. Update its expected durations in `e2e/brew.e2e.ts` when recipes change. For animation, sound, wake lock or PWA changes, also verify in real time:
1. `pnpm dev` - check UI interactions
2. Run through a full brew cycle
3. `pnpm build && pnpm preview` - verify PWA behavior in incognito
4. Check DevTools → Application → Service Workers

### Svelte 5 Notes
Recently migrated from Svelte 4. Uses traditional stores (not runes) for state management.

## Agent skills

### Issue tracker

Issues and specs live as markdown files under `.scratch/<feature>/` in this repo — local-markdown tracker, no GitHub. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical triage roles, recorded as `Status:` values in issue files. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root, created lazily. See `docs/agents/domain.md`.