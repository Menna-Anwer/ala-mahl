import { clockText, minutesFromSeconds } from './timer.util';

describe('session timer helpers', () => {
  it('shows minutes and seconds under an hour', () => {
    expect(clockText(0)).toBe('00:00');
    expect(clockText(65)).toBe('01:05');
    expect(clockText(3599)).toBe('59:59');
  });

  it('adds hours once the timer passes an hour', () => {
    expect(clockText(3600)).toBe('1:00:00');
    expect(clockText(3725)).toBe('1:02:05');
  });

  it('never shows negative time', () => {
    expect(clockText(-30)).toBe('00:00');
  });

  it('rounds logged seconds into minutes with a one minute floor', () => {
    expect(minutesFromSeconds(0)).toBe(0);
    expect(minutesFromSeconds(20)).toBe(1);
    expect(minutesFromSeconds(95)).toBe(2);
    expect(minutesFromSeconds(1800)).toBe(30);
  });
});
