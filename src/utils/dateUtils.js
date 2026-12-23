export function toISODate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return toISODate(new Date());
}

export function getRecentWorkingDays(count = 20, endDate = new Date()) {
  const days = [];
  const cursor = new Date(endDate);
  cursor.setHours(12, 0, 0, 0);

  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0) {
      // Exclude Sundays as college holiday
      days.unshift(toISODate(cursor));
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return days;
}

export function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    startDate: toISODate(start),
    endDate: toISODate(now),
  };
}

export function getMonthRange(yearMonth) {
  // yearMonth format: YYYY-MM
  const [y, m] = yearMonth.split('-').map(Number);
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0);
  const today = new Date();
  const cappedEnd = end > today ? today : end;
  return {
    startDate: toISODate(start),
    endDate: toISODate(cappedEnd < start ? end : cappedEnd),
  };
}

export function getCurrentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function formatReadableDate(iso) {
  if (!iso) return '—';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return iso;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthLabel(yearMonth) {
  if (!yearMonth) return '—';
  const [y, m] = yearMonth.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function computeStudentAttendance(studentId, attendanceRecords, startDate = null, endDate = null) {
  const relevantDates = Object.keys(attendanceRecords || {})
    .filter((date) => {
      if (startDate && date < startDate) return false;
      if (endDate && date > endDate) return false;
      return true;
    })
    .sort();

  let totalWorkingDays = 0;
  let presentDays = 0;
  let absentDays = 0;
  let lateDays = 0;

  relevantDates.forEach((date) => {
    const status = attendanceRecords[date]?.[studentId];
    if (!status) return;
    totalWorkingDays += 1;
    if (status === 'Present') {
      presentDays += 1;
    } else if (status === 'Late') {
      lateDays += 1;
      // Late counts toward attended days for percentage calculation
      presentDays += 1;
    } else if (status === 'Absent') {
      absentDays += 1;
    }
  });

  const percentage =
    totalWorkingDays > 0 ? Math.round((presentDays / totalWorkingDays) * 1000) / 10 : 0;

  return {
    totalWorkingDays,
    presentDays,
    absentDays,
    lateDays,
    percentage,
  };
}

export function getAcademicYears() {
  return ['2026-2027', '2025-2026', '2024-2025'];
}

export function getYearLabel(year) {
  const map = {
    1: 'I Year',
    2: 'II Year',
    3: 'III Year',
    4: 'IV Year',
  };
  return map[Number(year)] || `Year ${year}`;
}

export function triggerScopedPrint(isModal = false) {
  if (isModal) {
    document.body.classList.add('printing-modal');
  }
  const cleanup = () => {
    document.body.classList.remove('printing-modal');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  // Allow DOM classes to apply before opening print dialog
  setTimeout(() => {
    window.print();
  }, 40);
}
