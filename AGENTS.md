# Ultimate Brew

V60 timer PWA. TypeScript, Svelte 5 stores, Vite, Workbox and Howler.
Use pnpm 12 and Node >=22.22.1. Do not add code comments. Express intent through names and structure.

## Implementation and review

- In bb, follow global delegation rules. For approved plans, Codex owns decisions and acceptance. One DeepSeek OpenCode worker implements and verifies the change in the agreed worktree. Workers never delegate.
- Return the base SHA, changed files, checks and results, evidence for the affected scenario and any gaps. The coordinator inspects the relevant artifact or diff. Repeat checks only for a specific risk or changed inputs.

## Invariants

- Change settings or the selected recipe. Never mutate derived steps. New recipes need a unique ID, a coffee-to-water ratio and water percentages totaling 100. Update expected durations in e2e/brew.e2e.ts.
- For timer, audio, Wake Lock or PWA work, read [runtime behavior](docs/agents/runtime.md). Before diagnosing a stale UI, confirm the build actually running on the device.
- Before changing netlify.toml, deploys or caching/headers, read the relevant Netlify skills in .agents/skills/.

## Verification

- For code changes run `pnpm verify` and `pnpm test:e2e` (production build and Chromium with a virtual clock). For missing browser dependencies use `pnpm exec playwright install --with-deps chromium`.
- For animation, sound, Wake Lock or PWA changes also test interactions and a full real-time brew with `pnpm dev`. Check the production worker and offline behavior in a clean profile with `pnpm build && pnpm preview`. State any untested device behavior.

## Project docs

- [Issues and specs](docs/agents/issue-tracker.md) live in .scratch/ per feature. Use [triage statuses](docs/agents/triage-labels.md).
- For terminology and decisions see [domain conventions](docs/agents/domain.md).
