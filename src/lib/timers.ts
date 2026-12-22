export type Cancel = () => void;

export interface TimerGroup {
  after(delayMs: number, task: () => void): Cancel;
  clear(): void;
}

export function createTimerGroup(): TimerGroup {
  const handles = new Set<ReturnType<typeof setTimeout>>();

  return {
    after(delayMs, task) {
      const handle = setTimeout(() => {
        handles.delete(handle);
        task();
      }, delayMs);
      handles.add(handle);
      return () => {
        clearTimeout(handle);
        handles.delete(handle);
      };
    },
    clear() {
      handles.forEach(clearTimeout);
      handles.clear();
    },
  };
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
