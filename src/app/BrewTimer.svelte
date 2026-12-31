<script lang="ts">
  import NumberFlow, { NumberFlowGroup } from '@number-flow/svelte';
  import { activeStep, brewingState } from './store';
  import { formatTime, formatAmount, getTimeParts } from './utils';

  const timeFormat = { minimumIntegerDigits: 2 };
  const secondsDigits = { 1: { max: 5 } };
  const amountFormat = {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    useGrouping: false,
  };
  const integerFormat = { useGrouping: false };
  let msPerGram = 0;

  // Time rounds at half-second boundaries and rolls minutes at 60.
  $: halfSeconds = Math.floor($brewingState.elapsedTime * 2);
  $: nowAmount = Number(formatAmount($brewingState.amount));
  $: [nowInteger, nowTenths] = formatAmount(nowAmount).split('.').map(Number);
  $: if ($activeStep?.amount) {
    msPerGram = ($activeStep.duration * 1000) / $activeStep.amount;
  }
  $: nowIntegerTiming = { duration: msPerGram, easing: 'linear' };
  $: nowTenthsTiming = { duration: msPerGram / 10, easing: 'linear' };
  $: stepAmount = Number(formatAmount($activeStep?.amountAfter ?? 0));
  $: nowTime = getTimeParts(halfSeconds / 2);
  $: stepTime = getTimeParts($activeStep?.durationAfter ?? 0);
</script>

{#if $activeStep != null}
  <NumberFlowGroup>
    <div class="timer">
      <div class="timer__info timer__info--now timer-info">
        <legend class="timer-info__legend">now</legend>
        <h2 class="timer-info__amount" aria-label={formatAmount(nowAmount)}>
          <span class="timer-info__amount-value" aria-hidden="true">
            <NumberFlow
              value={nowInteger}
              format={integerFormat}
              locales="en"
              trend={1}
              transformTiming={nowIntegerTiming}
              spinTiming={nowIntegerTiming}
            />
            <span>.</span>
            <NumberFlow
              value={nowTenths}
              format={integerFormat}
              locales="en"
              trend={1}
              transformTiming={nowTenthsTiming}
              spinTiming={nowTenthsTiming}
            />
          </span>
        </h2>
        <h3 class="timer-info__time" aria-label={formatTime(halfSeconds / 2)}>
          <NumberFlow
            value={nowTime.minutes}
            format={timeFormat}
            locales="en"
            trend={1}
            aria-hidden="true"
          />
          <NumberFlow
            prefix=":"
            value={nowTime.seconds}
            format={timeFormat}
            digits={secondsDigits}
            locales="en"
            trend={1}
            aria-hidden="true"
          />
        </h3>
      </div>
      <div class="timer__info timer-info">
        <legend class="timer-info__legend">step</legend>
        <h2
          class="timer-info__amount"
          aria-label={formatAmount($activeStep.amountAfter)}
        >
          <NumberFlow
            value={stepAmount}
            format={amountFormat}
            locales="en"
            trend={1}
            aria-hidden="true"
          />
        </h2>
        <h3
          class="timer-info__time"
          aria-label={formatTime($activeStep.durationAfter)}
        >
          <NumberFlow
            value={stepTime.minutes}
            format={timeFormat}
            locales="en"
            trend={1}
            aria-hidden="true"
          />
          <NumberFlow
            prefix=":"
            value={stepTime.seconds}
            format={timeFormat}
            digits={secondsDigits}
            locales="en"
            trend={1}
            aria-hidden="true"
          />
        </h3>
      </div>
      <div class="timer__legend-container">
        <legend class="timer__legend">g</legend>
        <legend class="timer__legend timer__legend--min">min</legend>
      </div>
    </div>
  </NumberFlowGroup>
{/if}

<style>
  .timer {
    display: flex;
    align-items: center;
    background: var(--accent);
    border-radius: var(--border-radius);
    padding: 0.7rem 0;
    position: relative;
    min-height: 12.4rem;
  }

  .timer__info {
    flex: 1;
  }

  .timer__info--now {
    text-align: right;
    border-right: 1px solid var(--main);
  }

  .timer__legend-container {
    position: absolute;
    right: 0.4rem;
    bottom: 1.1rem;
    display: flex;
    flex-direction: column;
  }

  .timer__legend {
    font-size: 1.6rem;
    font-weight: 500;
    color: var(--main);
    text-align: right;
  }

  .timer__legend--min {
    margin-top: 1.7rem;
  }

  .timer-info {
    color: var(--main);
    font-weight: 500;
    padding: 0 1rem;
  }

  .timer-info__legend {
    width: 100%;
    font-size: 1.6rem;
  }

  .timer-info__amount {
    font-family: var(--font-mono);
    font-size: 3.6rem;
  }

  .timer-info__amount-value {
    display: inline-flex;
    align-items: baseline;
  }

  .timer-info__time {
    display: flex;
    align-items: baseline;
    font-family: var(--font-mono);
    font-size: 2.6rem;
  }

  .timer__info--now .timer-info__time {
    justify-content: flex-end;
  }
</style>
