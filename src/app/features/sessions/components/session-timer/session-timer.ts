import { Component, OnInit, computed, inject, input, output } from '@angular/core';
import { SessionTimerService } from '../../../../core/services/session-timer.service';
import { clockText } from '../../../../shared/util/timer.util';

@Component({
  selector: 'app-session-timer',
  templateUrl: './session-timer.html',
  styleUrl: './session-timer.scss',
})
export class SessionTimer implements OnInit {
  readonly sessionId = input.required<string>();
  readonly plannedMinutes = input.required<number>();
  readonly loggedMinutes = input(0);
  readonly saving = input(false);
  readonly note = input('');
  readonly finished = output<number>();
  readonly timer = inject(SessionTimerService);
  readonly clock = computed(() => clockText(this.timer.elapsedSeconds()));
  readonly percent = computed(() => {
    const planned = this.plannedMinutes() * 60;
    return planned ? Math.min(100, Math.round((this.timer.elapsedSeconds() / planned) * 100)) : 0;
  });
  readonly hint = computed(() => {
    const elapsed = this.timer.elapsedSeconds();
    if (this.timer.running()) return 'المؤقت شغّال. ركّزي في الجلسة، إحنا بنحسب الوقت بس.';
    if (elapsed === 0) return 'شغّلي المؤقت قبل ما تبدأي، ونشوف الوقت الفعلي جنب المخطط.';
    if (elapsed > this.plannedMinutes() * 60)
      return 'خدتي وقت أكتر من المخطط. عادي، سجّليه زي ما هو.';
    return 'المؤقت واقف. الوقت اللي عدّى محفوظ، وتقدري تكمّلي في أي وقت.';
  });
  ngOnInit() {
    this.timer.open(this.sessionId());
  }
  start() {
    this.timer.start();
  }
  pause() {
    this.timer.pause();
  }
  reset() {
    this.timer.reset();
  }
  save() {
    const minutes = this.timer.finish();
    if (minutes > 0) this.finished.emit(minutes);
  }
}
