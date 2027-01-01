# Brew runtime

## Timer and recipes

In src/app/store/, recipeStore.ts and settingsStore.ts persist the selection and amounts.
stepsStore.ts derives each amount from the water percentage, formats the message
placeholder and accumulates amountAfter and durationAfter. A zero percentage marks
a wait or other action. brewingStore.ts tracks brew progress. Check cancel, restart,
step boundaries and completion in e2e/brew.e2e.ts.

## Device behavior

A non-null activeStepIndex triggers playSound(). src/app/utils/audio.ts lazily
loads bing.webm or bing.mp3, resumes a paused Howler context and stops audio when
hidden. Check playback on the target device. Screen Wake Lock belongs to the brew
lifecycle in src/app/utils/wakeLock.ts. Check release on stop and completion.

## Service worker

vite.config.ts configures injectManifest, inline registration in production and a
module worker in dev. Check globPatterns when assets change. src/sw.ts precaches
the manifest entries, cleans obsolete precaches and claims clients on activation.
Workbox resolves / to index.html. User settings live in localStorage.

An open tab can still execute the previous JavaScript after activation. Compare
the loaded asset hash to the deployed build, reload and verify the hash before
another UI fix. In a clean production profile check registration and activation
in DevTools, then reload / offline and verify fonts, icons and audio.
