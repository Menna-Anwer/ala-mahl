import { StudySession } from '../../core/models/planner.model';
import { localDate } from './date.util';

export interface DayProgress {
  date: string;
  label: string;
  planned: number;
  completed: number;
  plannedPercent: number;
  completedPercent: number;
}

export interface WeekProgress {
  sessions: number;
  completed: number;
  plannedMinutes: number;
  completedMinutes: number;
  spentMinutes: number;
  review: number;
  percent: number;
  days: DayProgress[];
}

const DAY_LABELS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

export function weekProgress(sessions: StudySession[], days: Date[]): WeekProgress {
  const keys = days.map((day) => localDate(day));
  const inWeek = sessions.filter((session) => keys.includes(session.date));
  const completedSessions = inWeek.filter((session) => session.status === 'completed');
  const plannedMinutes = inWeek.reduce((sum, session) => sum + (session.minutes || 0), 0);
  const completedMinutes = completedSessions.reduce((sum, session) => sum + (session.minutes || 0), 0);
  const spentMinutes = inWeek.reduce((sum, session) => sum + (session.spentMinutes || 0), 0);
  const review = inWeek.filter((session) => session.needsReview).length;
  const perDay = days.map((day) => {
    const key = localDate(day);
    const daySessions = inWeek.filter((session) => session.date === key);
    return {
      date: key,
      label: DAY_LABELS[day.getDay()],
      planned: daySessions.reduce((sum, session) => sum + (session.minutes || 0), 0),
      completed: daySessions
        .filter((session) => session.status === 'completed')
        .reduce((sum, session) => sum + (session.minutes || 0), 0),
    };
  });
  const tallest = Math.max(1, ...perDay.map((day) => day.planned));
  return {
    sessions: inWeek.length,
    completed: completedSessions.length,
    plannedMinutes,
    completedMinutes,
    spentMinutes,
    review,
    percent: inWeek.length ? Math.round((completedSessions.length / inWeek.length) * 100) : 0,
    days: perDay.map((day) => ({
      ...day,
      plannedPercent: Math.round((day.planned / tallest) * 100),
      completedPercent: Math.round((day.completed / tallest) * 100),
    })),
  };
}
