import { ONE_SEC } from '../consts';

export const createTimer = (
  seconds: number,
  update: (elapsed: number) => void,
  finish: () => void,
) => {
  let startTime: number | null = null;
  let duration: number;
  let frame: number | null = null;
  let cancelled = false;

  const init = (millis: number) => {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = null;
    }

    startTime = null;
    duration = millis;
  };

  const step = (time: number) => {
    if (startTime === null || cancelled) {
      return;
    }

    const elapsed = time - startTime;

    if (elapsed <= duration) {
      update(elapsed / ONE_SEC);
      frame = requestAnimationFrame(step);
    } else {
      init(duration);
      finish();
    }
  };

  init(seconds * ONE_SEC);

  return {
    cancel: () => {
      cancelled = true;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      startTime = null;
    },
    reset: (seconds?: number) =>
      init(seconds != null ? seconds * ONE_SEC : duration),
    elapsed: () =>
      Math.min(
        duration / ONE_SEC,
        startTime === null
          ? duration / ONE_SEC
          : (performance.now() - startTime) / ONE_SEC,
      ),
    start: () => {
      startTime = performance.now();
      step(startTime);
    },
  };
};
