export type Listener<T> = (value: T) => void;
export type Unsubscribe = () => void;

export interface Emitter<T> {
  emit(value: T): void;
  subscribe(listener: Listener<T>): Unsubscribe;
}

export function createEmitter<T>(): Emitter<T> {
  const listeners = new Set<Listener<T>>();

  return {
    emit(value) {
      [...listeners].forEach((listener) => listener(value));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
