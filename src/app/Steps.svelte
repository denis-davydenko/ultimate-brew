<script>
  import { activeStep, brewingState, steps } from './store';

  let activeStepElement;
  $: {
    if (activeStepElement) {
      activeStepElement.scrollIntoView({ behavior: 'smooth' });
    }
  }
</script>

<ul class="steps">
  {#each $steps as step, i (i)}
    {#if step === $activeStep}
      <li
        bind:this={activeStepElement}
        class="step step--active"
        style:--step-progress={Math.max(0, $brewingState.elapsedTimeForStep) /
          step.duration}
      >
        <span class="step__text">
          {step.message}
        </span>
      </li>
    {:else}
      <li class="step">
        <span class="step__text">{step.message}</span>
      </li>
    {/if}
  {/each}
</ul>

<style>
  .steps {
    display: flex;
    flex-direction: column;
    padding: 0 0.4rem;
  }

  .step {
    background: transparent;
    border: 1px solid transparent;
  }

  .step__text {
    display: block;
    padding: 0.4rem 0.8rem;
    text-align: center;
    width: 100%;
    background: var(--accent);
    color: transparent;
    background-clip: text;
  }

  .step--active {
    /* Blend across one CSS pixel, entirely outside the bar at 0% and 100%. */
    --fill-start: calc((100% + 1px) * var(--step-progress) - 1px);
    --fill-end: calc(var(--fill-start) + 1px);

    border: 1px solid var(--accent);
    border-radius: var(--border-radius);
    background-image: linear-gradient(
      90deg,
      var(--accent) var(--fill-start),
      transparent var(--fill-end)
    );
  }

  .step--active .step__text {
    font-weight: 500;
    background-image: linear-gradient(
      90deg,
      var(--main) var(--fill-start),
      var(--accent) var(--fill-end)
    );
  }
</style>
