# Ultimate Brew

A V60 pour-over brewing assistant PWA: step-by-step recipes with timed pours and audio cues.

## Features

- Step-by-step V60 recipes; each step's water amount is computed from the total water
- Per-step timer with sound cues (Howler.js) and Screen Wake Lock during a brew
- Offline-ready PWA: service worker precache and installable manifest

## Stack

Svelte 5 · Vite 5 · vite-plugin-pwa (Workbox) · Howler.js

## Development

Requires Node.js >= 22.22.1 and pnpm.

```sh
pnpm install
pnpm dev      # dev server (service worker enabled)
pnpm build    # production build to dist/
pnpm preview  # preview the production build
pnpm lint     # ESLint
```

Live: https://ultimate-brew.netlify.app

## License

MIT — see [LICENSE](LICENSE).
