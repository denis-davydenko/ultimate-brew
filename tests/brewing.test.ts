import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { get } from 'svelte/store';
import {
  appState,
  AppState,
  brewingState,
  activeStepIndex,
  settings,
  steps,
} from '../src/app/store';
import { playSound } from '../src/app/utils/audio';

vi.mock('../src/app/utils/audio', () => ({ playSound: vi.fn() }));
vi.hoisted(() => {
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: vi.fn(),
  });
});

let now = 0;
const frames = new Map<number, FrameRequestCallback>();

function advance(ms: number) {
  now += ms;
  const callbacks = [...frames.values()];
  frames.clear();
  for (const callback of callbacks) callback(now);
}

beforeEach(() => {
  now = 0;
  let id = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.clearAllMocks();
});

afterEach(() => {
  appState.stop();
  frames.clear();
  vi.restoreAllMocks();
});

test('brewing tracks pour and wait amounts and stops after the last step', () => {
  settings.updateWater(300);
  appState.brew();
  expect(get(activeStepIndex)).toBe(0);
  advance(2500);
  expect(get(brewingState)).toMatchObject({ elapsedTime: 2.5, amount: 18 });
  advance(2500);
  expect(get(activeStepIndex)).toBe(0);
  advance(1);
  expect(get(activeStepIndex)).toBe(1);
  advance(1000);
  expect(get(brewingState)).toEqual({
    elapsedTime: 6,
    elapsedTimeForStep: 1,
    amount: 36,
    amountForStep: 0,
  });
  for (const step of get(steps).slice(1)) advance(step.duration * 1000 + 1);
  expect(get(appState)).toBe(AppState.idle);
  expect(get(activeStepIndex)).toBeNull();
  expect(frames.size).toBe(0);
  expect(playSound).toHaveBeenCalledTimes(get(steps).length);
});

test('cancel removes the pending frame and restart starts from zero', () => {
  appState.brew();
  advance(4000);
  appState.stop();
  expect(frames.size).toBe(0);
  expect(get(activeStepIndex)).toBeNull();
  advance(2000);
  appState.brew();
  expect(get(brewingState).elapsedTime).toBe(0);
  advance(2000);
  expect(get(activeStepIndex)).toBe(0);
  expect(get(brewingState).elapsedTime).toBe(2);
  expect(frames.size).toBe(1);
});
