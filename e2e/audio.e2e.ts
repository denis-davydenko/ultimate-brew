import { expect, test } from '@playwright/test';

test('brewing plays real audio', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.evaluate(() => {
    const state = { peak: 0 };
    (
      globalThis as typeof globalThis & { __brewPeak?: { peak: number } }
    ).__brewPeak = state;
    const originalConnect = AudioNode.prototype.connect as (
      this: AudioNode,
      destination: AudioNode,
      output?: number,
      input?: number,
    ) => AudioNode;
    const analysers = new Map<
      BaseAudioContext,
      { analyser: AnalyserNode; samples: Float32Array<ArrayBuffer> }
    >();

    const sample = () => {
      for (const { analyser, samples } of analysers.values()) {
        analyser.getFloatTimeDomainData(samples);
        for (const value of samples) {
          const amplitude = Math.abs(value);
          if (amplitude > state.peak) state.peak = amplitude;
        }
      }
      if (state.peak <= 0) requestAnimationFrame(sample);
    };

    AudioNode.prototype.connect = function (
      this: AudioNode,
      destination: AudioNode,
      output?: number,
      input?: number,
    ) {
      const result = originalConnect.call(this, destination, output, input);
      if (destination === this.context.destination) {
        let entry = analysers.get(this.context);
        if (!entry) {
          const analyser = this.context.createAnalyser();
          analyser.fftSize = 2048;
          entry = {
            analyser,
            samples: new Float32Array(analyser.fftSize),
          };
          analysers.set(this.context, entry);
          requestAnimationFrame(sample);
        }
        originalConnect.call(this, entry.analyser);
      }
      return result;
    } as typeof AudioNode.prototype.connect;
  });

  await page.getByRole('button', { name: 'Brew!' }).click();
  await expect(page.locator('.step--active')).toHaveCount(1);
  await page.waitForFunction(
    () =>
      ((
        globalThis as typeof globalThis & {
          __brewPeak?: { peak: number };
        }
      ).__brewPeak?.peak ?? 0) > 0,
  );
});
