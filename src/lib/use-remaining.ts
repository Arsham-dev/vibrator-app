import { useEffect, useState } from 'react';

const TICK_MS = 250;

export function useRemaining(endsAt: number | null): number {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => setRemaining(Math.max(0, endsAt - Date.now()));
    const timer = setInterval(tick, TICK_MS);
    tick();
    return () => clearInterval(timer);
  }, [endsAt]);

  return endsAt === null ? 0 : remaining;
}
