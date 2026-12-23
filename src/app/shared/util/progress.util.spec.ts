import { StudySession } from '../../core/models/planner.model';
import { weekDays } from './date.util';
import { weekProgress } from './progress.util';

function session(partial: Partial<StudySession>): StudySession {
  return {
    id: 'x',
    topicId: 't1',
    title: 'جلسة',
    date: '2026-12-19',
    minutes: 30,
    kind: 'قراءة',
    task: '',
    status: 'planned',
    understood: '',
    question: '',
    needsReview: false,
    ...partial,
  };
}

describe('weekly progress', () => {
  const days = weekDays(new Date(2026, 11, 22));

  it('counts only the sessions inside the shown week', () => {
    const data = weekProgress(
      [session({ id: 'a' }), session({ id: 'b', date: '2026-11-21' })],
      days,
    );
    expect(data.sessions).toBe(1);
  });

  it('adds planned and completed minutes and the completion share', () => {
    const data = weekProgress(
      [
        session({ id: 'a', date: '2026-12-19', minutes: 40, status: 'completed', spentMinutes: 35 }),
        session({ id: 'b', date: '2026-12-20', minutes: 20 }),
        session({ id: 'c', date: '2026-12-20', minutes: 40, status: 'completed' }),
        session({ id: 'd', date: '2026-12-21', minutes: 10, needsReview: true }),
      ],
      days,
    );
    expect(data.sessions).toBe(4);
    expect(data.completed).toBe(2);
    expect(data.plannedMinutes).toBe(110);
    expect(data.completedMinutes).toBe(80);
    expect(data.spentMinutes).toBe(35);
    expect(data.review).toBe(1);
    expect(data.percent).toBe(50);
  });

  it('scales the day bars to the busiest day', () => {
    const data = weekProgress(
      [
        session({ id: 'a', date: '2026-12-19', minutes: 60, status: 'completed' }),
        session({ id: 'b', date: '2026-12-20', minutes: 30 }),
      ],
      days,
    );
    const saturday = data.days[0];
    const sunday = data.days[1];
    expect(saturday.date).toBe('2026-12-19');
    expect(saturday.plannedPercent).toBe(100);
    expect(saturday.completedPercent).toBe(100);
    expect(sunday.plannedPercent).toBe(50);
    expect(sunday.completedPercent).toBe(0);
  });

  it('stays at zero for an empty week', () => {
    const data = weekProgress([], days);
    expect(data.percent).toBe(0);
    expect(data.days).toHaveLength(7);
    expect(data.days.every((day) => day.plannedPercent === 0)).toBe(true);
  });
});
