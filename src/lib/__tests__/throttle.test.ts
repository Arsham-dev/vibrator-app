import { createThrottle } from '../throttle';

describe('createThrottle', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('runs at once, then once more after the interval', () => {
    const task = jest.fn();
    const throttled = createThrottle(task, 100);

    throttled();
    throttled();
    throttled();
    expect(task).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(100);
    expect(task).toHaveBeenCalledTimes(2);
  });

  it('drops the pending run when cancelled', () => {
    const task = jest.fn();
    const throttled = createThrottle(task, 100);

    throttled();
    throttled();
    throttled.cancel();
    jest.advanceTimersByTime(500);

    expect(task).toHaveBeenCalledTimes(1);
  });

  it('runs immediately again after being cancelled', () => {
    const task = jest.fn();
    const throttled = createThrottle(task, 100);

    throttled();
    throttled.cancel();
    throttled();

    expect(task).toHaveBeenCalledTimes(2);
  });
});
