export function normalizePublishedAt(
  value: string | number | null | undefined
): Date | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  // Unix timestamp seconds
  if (typeof value === "number") {
    const date = new Date(
      value * 1000
    );

    return isValidDate(date)
      ? date
      : null;
  }

  const input = value.trim();

  if (!input) {
    return null;
  }

  // Unix timestamp string
  if (/^\d+$/.test(input)) {
    const timestamp =
      Number(input);

    const date = new Date(
      timestamp * 1000
    );

    return isValidDate(date)
      ? date
      : null;
  }

  // DD/MM/YYYY
  const dateOnlyMatch =
    input.match(
      /^(\d{2})\/(\d{2})\/(\d{4})$/
    );

  if (dateOnlyMatch) {
    const [
      ,
      day,
      month,
      year,
    ] = dateOnlyMatch;

    const date = new Date(
      Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day)
      )
    );

    return isValidDate(date)
      ? date
      : null;
  }

  // ISO 8601 / JavaScript date
  const date = new Date(input);

  return isValidDate(date)
    ? date
    : null;
}

function isValidDate(
  date: Date
): boolean {
  return !Number.isNaN(
    date.getTime()
  );
}