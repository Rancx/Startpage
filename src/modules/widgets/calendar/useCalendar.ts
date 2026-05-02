import { useState, useMemo } from 'react';

export function useCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const today = new Date();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const days = useMemo(() => {
    const result: (number | null)[] = [];
    const adjustedStart = startDay === 0 ? 6 : startDay - 1;
    for (let i = 0; i < adjustedStart; i++) result.push(null);
    for (let d = 1; d <= daysInMonth; d++) result.push(d);
    return result;
  }, [year, month, daysInMonth, startDay]);

  const monthLabel = `${year}年${month + 1}月`;

  return { days, monthLabel, year, month, today, prevMonth, nextMonth };
}
