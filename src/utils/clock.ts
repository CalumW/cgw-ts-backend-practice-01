export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function now(): Date {
  return new Date();
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}
