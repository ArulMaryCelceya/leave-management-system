function startOfDayUtc(d) {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

function daysBetweenInclusiveUtc(a, b) {
  const start = startOfDayUtc(a);
  const end = startOfDayUtc(b);
  const ms = end.getTime() - start.getTime();
  const days = Math.floor(ms / 86400000) + 1;
  return days;
}

function monthKeyUtc(d) {
  const x = new Date(d);
  const y = x.getUTCFullYear();
  const m = x.getUTCMonth() + 1;
  return `${y}-${String(m).padStart(2, "0")}`;
}

function startOfMonthUtc(d) {
  const x = new Date(d);
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1, 0, 0, 0, 0));
}

function endOfMonthUtc(d) {
  const x = new Date(d);
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0, 0, 0, 0, 0));
}

function addMonthsUtc(d, months) {
  const x = new Date(d);
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + months, 1, 0, 0, 0, 0));
}

function clampRangeOverlapDaysUtc(rangeAStart, rangeAEnd, rangeBStart, rangeBEnd) {
  const aS = startOfDayUtc(rangeAStart);
  const aE = startOfDayUtc(rangeAEnd);
  const bS = startOfDayUtc(rangeBStart);
  const bE = startOfDayUtc(rangeBEnd);
  const start = aS > bS ? aS : bS;
  const end = aE < bE ? aE : bE;
  if (end < start) return 0;
  return daysBetweenInclusiveUtc(start, end);
}

function splitRangeByMonthUtc(startDate, endDate) {
  const start = startOfDayUtc(startDate);
  const end = startOfDayUtc(endDate);
  const chunks = [];
  let cursor = startOfMonthUtc(start);
  const lastMonthStart = startOfMonthUtc(end);

  while (cursor <= lastMonthStart) {
    const mStart = cursor;
    const mEnd = endOfMonthUtc(cursor);
    const overlapDays = clampRangeOverlapDaysUtc(start, end, mStart, mEnd);
    if (overlapDays > 0) {
      chunks.push({ monthKey: monthKeyUtc(cursor), monthStart: mStart, monthEnd: mEnd, days: overlapDays });
    }
    cursor = addMonthsUtc(cursor, 1);
  }

  return chunks;
}

module.exports = {
  startOfDayUtc,
  daysBetweenInclusiveUtc,
  monthKeyUtc,
  startOfMonthUtc,
  endOfMonthUtc,
  clampRangeOverlapDaysUtc,
  splitRangeByMonthUtc,
};

