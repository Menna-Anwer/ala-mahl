import { TestBed } from '@angular/core/testing';
import { SessionTimerService } from './session-timer.service';

describe('SessionTimerService', () => {
  let timer: SessionTimerService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    timer = TestBed.inject(SessionTimerService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts seconds while running and stops on pause', () => {
    timer.open('s1');
    expect(timer.elapsedSeconds()).toBe(0);
    timer.start();
    expect(timer.running()).toBe(true);
    vi.advanceTimersByTime(3000);
    expect(timer.elapsedSeconds()).toBe(3);
    timer.pause();
    expect(timer.running()).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(timer.elapsedSeconds()).toBe(3);
  });

  it('resumes from the saved seconds', () => {
    timer.open('s1');
    timer.start();
    vi.advanceTimersByTime(2000);
    timer.pause();
    timer.start();
    vi.advanceTimersByTime(1000);
    expect(timer.elapsedSeconds()).toBe(3);
  });

  it('turns the tracked time into logged minutes on finish', () => {
    timer.open('s1');
    timer.start();
    vi.advanceTimersByTime(90_000);
    expect(timer.finish()).toBe(2);
    expect(timer.running()).toBe(false);
  });

  it('keeps the timer for one session apart from another', () => {
    timer.open('s1');
    timer.start();
    vi.advanceTimersByTime(4000);
    timer.pause();
    timer.open('s2');
    expect(timer.elapsedSeconds()).toBe(0);
    timer.open('s1');
    expect(timer.elapsedSeconds()).toBe(4);
  });

  it('clears the time on reset', () => {
    timer.open('s1');
    timer.start();
    vi.advanceTimersByTime(10_000);
    timer.reset();
    expect(timer.elapsedSeconds()).toBe(0);
    expect(localStorage.getItem('ala-mahl:timer:s1')).toBeNull();
  });
});
