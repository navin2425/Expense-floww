export function getCurrentMonthYear(referenceDate = new Date()) {
  const year = referenceDate.getUTCFullYear();
  const month = referenceDate.getUTCMonth() + 1;

  const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const startOfNextMonth = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));

  return { year, month, startOfMonth, startOfNextMonth };
}

export function getRecentMonthsWindow(monthsCount = 6, referenceDate = new Date()) {
  const { year, month, startOfNextMonth } = getCurrentMonthYear(referenceDate);
  const startDate = new Date(Date.UTC(year, month - monthsCount, 1, 0, 0, 0, 0));

  const months = [];
  for (let offset = monthsCount - 1; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(year, month - 1 - offset, 1));
    months.push({
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      label: d.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }),
    });
  }

  return { startDate, endDate: startOfNextMonth, months };
}
