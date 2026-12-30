type WakeRequest = { lock: WakeLockSentinel | null };

let current: WakeRequest | null = null;

export async function requestWakeLock() {
  if (!('wakeLock' in navigator) || (current && !current.lock?.released)) {
    return;
  }

  const request: WakeRequest = { lock: null };
  current = request;

  try {
    const lock = await navigator.wakeLock.request('screen');
    // The brew may have ended or restarted while the request was pending.
    if (current !== request) {
      await lock.release();
      return;
    }
    request.lock = lock;
  } catch (error) {
    if (current === request) current = null;
    console.error('Wake lock failed:', error);
  }
}

export async function releaseWakeLock() {
  const lock = current?.lock;
  current = null;
  if (lock) {
    try {
      await lock.release();
    } catch (error) {
      console.error('Wake lock release failed:', error);
    }
  }
}
