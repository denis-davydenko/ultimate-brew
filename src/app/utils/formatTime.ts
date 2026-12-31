const padWithZeroes = (number: number | string, count = 2) =>
  number.toString().padStart(count, '0');

export function getTimeParts(time: number) {
  const totalSeconds = Math.round(time);

  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  };
}

export function formatTime(time: number) {
  const { minutes, seconds } = getTimeParts(time);

  return `${padWithZeroes(minutes)}:${padWithZeroes(seconds, 2)}`;
}
