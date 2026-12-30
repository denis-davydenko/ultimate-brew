import { expect, test, vi } from 'vitest';
import { Howler } from 'howler';
import { playSound } from '../src/app/utils/audio';

const mocks = vi.hoisted(() => ({
  play: vi.fn(),
  stop: vi.fn(),
  resume: vi.fn(),
}));

vi.mock('howler', () => ({
  Howl: class {
    once(event: string, callback: () => void) {
      if (event === 'load') callback();
    }

    playing() {
      return false;
    }

    play() {
      mocks.play();
    }

    stop() {
      mocks.stop();
    }
  },
  Howler: {
    ctx: null as null | { state: string; resume: () => Promise<void> },
  },
}));

vi.hoisted(() => {
  vi.stubGlobal('document', { addEventListener: vi.fn() });
});

for (const state of ['suspended', 'interrupted']) {
  test(`waits for resume before play when the AudioContext is ${state}`, async () => {
    vi.clearAllMocks();
    const pending = Promise.withResolvers<void>();
    mocks.resume.mockReturnValueOnce(pending.promise);
    Howler.ctx = {
      state,
      resume: mocks.resume,
    } as unknown as AudioContext;

    const playing = playSound();
    await vi.waitFor(() => expect(mocks.resume).toHaveBeenCalledOnce());
    expect(mocks.play).not.toHaveBeenCalled();

    pending.resolve();
    await playing;
    expect(mocks.play).toHaveBeenCalledOnce();
  });
}
