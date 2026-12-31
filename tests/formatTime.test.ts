import { expect, test } from 'vitest';
import { formatTime, getTimeParts } from '../src/app/utils/formatTime';

test('rounds time at half-second boundaries', () => {
  expect(formatTime(0)).toBe('00:00');
  expect(formatTime(59.4)).toBe('00:59');
  expect(getTimeParts(59.4)).toEqual({ minutes: 0, seconds: 59 });
});

test('rolls seconds into the next minute', () => {
  expect(formatTime(59.5)).toBe('01:00');
  expect(getTimeParts(59.5)).toEqual({ minutes: 1, seconds: 0 });
  expect(formatTime(359.5)).toBe('06:00');
});
