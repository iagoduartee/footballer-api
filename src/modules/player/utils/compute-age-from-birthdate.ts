/** Full years elapsed since birthdate (ISO `YYYY-MM-DD` or Date). */
export function computeAgeFromBirthdate(birthdate: string | Date): number {
  const born =
    typeof birthdate === 'string' ? parseBirthdateString(birthdate) : birthdate;
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const monthDiff = today.getMonth() - born.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < born.getDate())) {
    age -= 1;
  }
  return age;
}

/** Latest birthdate (inclusive) for players at most `maxAge` years old today. */
export function computeMinBirthdateFromMaxAge(maxAge: number): Date {
  const today = new Date();
  return new Date(
    today.getFullYear() - maxAge,
    today.getMonth(),
    today.getDate(),
  );
}

function parseBirthdateString(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map((part) => Number(part));
  return new Date(year, month - 1, day);
}
