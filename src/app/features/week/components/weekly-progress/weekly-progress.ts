import { Component, computed, input } from '@angular/core';
import { StudySession } from '../../../../core/models/planner.model';
import { weekProgress } from '../../../../shared/util/progress.util';

@Component({
  selector: 'app-weekly-progress',
  templateUrl: './weekly-progress.html',
  styleUrl: './weekly-progress.scss',
})
export class WeeklyProgress {
  readonly sessions = input.required<StudySession[]>();
  readonly days = input.required<Date[]>();
  readonly data = computed(() => weekProgress(this.sessions(), this.days()));
  readonly minutesShare = computed(() => {
    const planned = this.data().plannedMinutes;
    return planned ? Math.round((this.data().completedMinutes / planned) * 100) : 0;
  });
}
