const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

export function getYearMonth(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

export function parseYearMonth(ym: string): { year: number; month: number } {
  const [y, m] = ym.split('-').map(Number);
  return { year: y, month: m };
}

export function shiftYearMonth(ym: string, delta: number): string {
  const { year, month } = parseYearMonth(ym);
  const d = new Date(year, month - 1 + delta, 1);
  return getYearMonth(d);
}

export function formatKoreanToday(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = WEEKDAYS_KO[date.getDay()];
  return `${year}년 ${month}월 ${day}일 ${weekday}요일`;
}

export function formatKoreanDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = WEEKDAYS_KO[date.getDay()];
  return `${m}월 ${d}일 (${weekday})`;
}

export function formatKoreanMonth(ym: string): string {
  const { year, month } = parseYearMonth(ym);
  return `${year}년 ${month}월`;
}

export function formatReceiptMonth(ym: string): string {
  const { year, month } = parseYearMonth(ym);
  return `${year}. ${pad2(month)}`;
}

export function formatKoreanTime(timestamp: number): string {
  const d = new Date(timestamp);
  const hours = d.getHours();
  const minutes = pad2(d.getMinutes());
  const period = hours >= 12 ? '오후' : '오전';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${period} ${displayHour}:${minutes}`;
}

export interface CalendarCell {
  dateStr: string | null;
  day: number | null;
  dayOfWeek: number; // 0 = Sun, 6 = Sat
}

export function getMonthCalendarCells(year: number, month: number): CalendarCell[] {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let i = 0; i < firstDay; i++) {
    cells.push({ dateStr: null, day: null, dayOfWeek: i % 7 });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
    const dayOfWeek = (firstDay + day - 1) % 7;
    cells.push({ dateStr, day, dayOfWeek });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ dateStr: null, day: null, dayOfWeek: cells.length % 7 });
  }

  return cells;
}

export function randomStampRotation(): number {
  const candidates = [-14, -12, -10, -8, -6, -4, 4, 6, 8, 10, 12, 14];
  return candidates[Math.floor(Math.random() * candidates.length)];
}
