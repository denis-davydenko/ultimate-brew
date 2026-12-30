const padWithZeroes = (number: number | string, count = 2) =>
  number.toString().padStart(count, '0');

const secondsToMinutes = (seconds: number) => Math.floor(seconds / 60);

export function formatTime(time: number) {
  const minutes = secondsToMinutes(time);
  const remainingSeconds = (time % 60).toFixed();

  return `${padWithZeroes(minutes)}:${padWithZeroes(remainingSeconds, 2)}`;
}
