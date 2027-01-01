export function parseTime(time: string): number {
  const [hours = Number.NaN, minutes = Number.NaN] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}
