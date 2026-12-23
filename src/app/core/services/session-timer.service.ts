import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Subscription, interval } from 'rxjs';
import { minutesFromSeconds } from '../../shared/util/timer.util';
import { readJson, removeKey, writeJson } from '../../shared/util/storage.util';

const KEY_PREFIX = 'ala-mahl:timer:';

interface StoredTimer {
  seconds: number;
  runningSince: number | null;
}

@Injectable({ providedIn: 'root' })
export class SessionTimerService {
  private readonly destroyRef = inject(DestroyRef);
  readonly sessionId = signal('');
  readonly elapsedSeconds = signal(0);
  readonly running = signal(false);
  readonly started = computed(() => this.elapsedSeconds() > 0);
  private baseSeconds = 0;
  private runningSince: number | null = null;
  private ticker: Subscription | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTicker());
  }

  open(sessionId: string) {
    if (this.sessionId() === sessionId) return;
    this.stopTicker();
    this.sessionId.set(sessionId);
    const saved = readJson<StoredTimer>(KEY_PREFIX + sessionId);
    this.baseSeconds = saved && saved.seconds > 0 ? saved.seconds : 0;
    this.runningSince = saved && typeof saved.runningSince === 'number' ? saved.runningSince : null;
    this.elapsedSeconds.set(this.elapsedNow());
    this.running.set(this.runningSince !== null);
    if (this.running()) this.startTicker();
  }

  start() {
    if (this.running()) return;
    this.runningSince = Date.now();
    this.running.set(true);
    this.elapsedSeconds.set(this.elapsedNow());
    this.persist();
    this.startTicker();
  }

  pause() {
    if (!this.running()) return;
    this.baseSeconds = this.elapsedNow();
    this.runningSince = null;
    this.running.set(false);
    this.elapsedSeconds.set(this.baseSeconds);
    this.stopTicker();
    this.persist();
  }

  reset() {
    this.stopTicker();
    this.baseSeconds = 0;
    this.runningSince = null;
    this.elapsedSeconds.set(0);
    this.running.set(false);
    removeKey(KEY_PREFIX + this.sessionId());
  }

  finish(): number {
    this.pause();
    this.baseSeconds = this.elapsedSeconds();
    this.persist();
    return minutesFromSeconds(this.baseSeconds);
  }

  private elapsedNow(): number {
    if (this.runningSince === null) return this.baseSeconds;
    return this.baseSeconds + Math.max(0, Math.floor((Date.now() - this.runningSince) / 1000));
  }

  private startTicker() {
    this.stopTicker();
    this.ticker = interval(500).subscribe(() => this.elapsedSeconds.set(this.elapsedNow()));
  }

  private stopTicker() {
    if (this.ticker) {
      this.ticker.unsubscribe();
      this.ticker = null;
    }
  }

  private persist() {
    if (!this.sessionId()) return;
    writeJson(KEY_PREFIX + this.sessionId(), {
      seconds: this.baseSeconds,
      runningSince: this.runningSince,
    });
  }
}
