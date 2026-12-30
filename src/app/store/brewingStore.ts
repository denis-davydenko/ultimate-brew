import { derived } from 'svelte/store';
import { appState, AppState } from './appStateStore';
import { activeStepIndex, steps } from './stepsStore';
import { createTimer } from '../utils';

const initialState = {
  elapsedTime: 0,
  elapsedTimeForStep: 0,
  amount: 0,
  amountForStep: 0,
};

export const brewingState = derived(
  [appState, steps],
  ([$appState, $steps], set) => {
    if ($appState === AppState.idle) {
      set(initialState);
      return;
    }

    let index = 0;
    const timer = createTimer($steps[index].duration, emit, nextStep);

    function nextStep() {
      index++;
      if (index === $steps.length) {
        appState.stop();
        return;
      }

      activeStepIndex.set(index);
      timer.reset($steps[index].duration);
      timer.start();
    }

    function emit(elapsedTimeForStep: number) {
      const currentStep = $steps[index];
      const elapsedTime =
        elapsedTimeForStep + currentStep.durationAfter - currentStep.duration;
      const amountForStep =
        (currentStep.amount / currentStep.duration) * elapsedTimeForStep;
      const amount =
        amountForStep + currentStep.amountAfter - currentStep.amount;

      set({ elapsedTime, elapsedTimeForStep, amount, amountForStep });
    }

    activeStepIndex.set(index);
    timer.start();

    return () => {
      activeStepIndex.set(null);
      timer.cancel();
    };
  },
  initialState,
);
