export interface Throttled {
  (): void;
  cancel(): void;
}

export function createThrottle(task: () => void, intervalMs: number): Throttled {
  let lastRun = Number.NEGATIVE_INFINITY;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = () => {
    timer = undefined;
    lastRun = Date.now();
    task();
  };

  const throttled = () => {
    if (timer) return;
    const wait = lastRun + intervalMs - Date.now();
    if (wait <= 0) {
      run();
      return;
    }
    timer = setTimeout(run, wait);
  };

  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    lastRun = Number.NEGATIVE_INFINITY;
  };

  return Object.assign(throttled, { cancel });
}
