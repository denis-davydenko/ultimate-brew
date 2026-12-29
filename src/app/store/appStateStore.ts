import { writable } from 'svelte/store';

export const AppState = { idle: 'idle', brewing: 'brewing' } as const;
export type AppState = (typeof AppState)[keyof typeof AppState];

function createAppState() {
  const { subscribe, set } = writable<AppState>(AppState.idle);

  return {
    subscribe,
    brew: () => set(AppState.brewing),
    stop: () => set(AppState.idle),
  };
}

export const appState = createAppState();
