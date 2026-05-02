import { useState, useEffect } from 'react';

interface CountdownDisplay {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isPast: boolean;
}

export function useCountdown(targetDate: string, showSeconds: boolean): CountdownDisplay {
  const calc = (): CountdownDisplay => {
    const now = Date.now();
    const target = new Date(targetDate).getTime();
    const diff = target - now;
    const totalSeconds = Math.floor(diff / 1000);
    const isPast = totalSeconds < 0;
    const abs = Math.abs(totalSeconds);
    return {
      days: Math.floor(abs / 86400),
      hours: Math.floor((abs % 86400) / 3600),
      minutes: Math.floor((abs % 3600) / 60),
      seconds: abs % 60,
      totalSeconds: abs,
      isPast,
    };
  };

  const [display, setDisplay] = useState<CountdownDisplay>(calc);

  useEffect(() => {
    setDisplay(calc());
    const interval = showSeconds ? 1000 : 60000;
    const timer = setInterval(() => setDisplay(calc()), interval);
    return () => clearInterval(timer);
  }, [targetDate, showSeconds]);

  return display;
}
