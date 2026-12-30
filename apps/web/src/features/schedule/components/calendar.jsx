import { CalendarOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, IconButton } from '../../../components/button.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { cx } from '../../../utils/class-names.js';
import { addDays, addMonths, formatDay, formatFullDay, formatMonth, monthOf, monthWeeks, weekDays } from '../calendar-dates.js';
import { useCalendar } from '../hooks/use-schedule.js';
import { SESSION_STATUS } from '../session-status.js';
import { MonthGrid } from './month-grid.jsx';
import { SessionList } from './session-list.jsx';
import styles from './calendar.module.css';

const VIEWS = [
  ['month', 'Tháng'],
  ['week', 'Tuần'],
];

function Toolbar({ state }) {
  const { date, today, view, setDate, setView } = state;
  const isMonth = view === 'month';
  const unit = isMonth ? 'Tháng' : 'Tuần';
  const week = weekDays(date);
  const go = (step) => {
    if (!isMonth) return setDate(addDays(date, step * 7));
    const next = addMonths(date, step);
    return setDate(monthOf(next) === monthOf(today) ? today : next);
  };
  return (
    <div className={styles.toolbar}>
      <div className={styles.period}>
        <IconButton icon={ChevronLeft} label={`${unit} trước`} onClick={() => go(-1)} />
        <IconButton icon={ChevronRight} label={`${unit} sau`} onClick={() => go(1)} />
        <h3 className={styles.heading} aria-live="polite">
          {isMonth ? formatMonth(date) : `${formatDay(week[0])} - ${formatDay(week[6])}`}
        </h3>
      </div>
      <div className={styles.tools}>
        <Button onClick={() => setDate(today)} disabled={date === today}>
          Hôm nay
        </Button>
        <div role="group" aria-label="Kiểu xem lịch" className={styles.views}>
          {VIEWS.map(([key, text]) => (
            <button key={key} type="button" aria-pressed={view === key} className={cx(styles.view, view === key && styles.active)} onClick={() => setView(key)}>
              {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Legend({ sessions }) {
  const used = Object.entries(SESSION_STATUS).filter(([status]) => sessions.some((session) => session.status === status));
  if (used.length < 2) return null;
  return (
    <ul className={styles.legend} aria-label="Chú thích">
      {used.map(([status, { label }]) => (
        <li key={status}>
          <span className={cx(styles.dot, styles[status])} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

// describe trả về { title, to, lines } của một buổi; renderActions là nút thao tác của Admin.
export function Calendar({ state, classId, describe, nameOf = ({ class: courseClass }) => courseClass.name, renderActions }) {
  const { date, today, view, setDate } = state;
  const isMonth = view === 'month';
  const days = isMonth ? monthWeeks(date).flat() : weekDays(date);
  const query = useCalendar({ from: days[0], to: days.at(-1), classId });

  return (
    <div className={styles.calendar}>
      <Toolbar state={state} />
      <QueryView query={query}>
        {(sessions) => {
          const sessionsOf = (day) => sessions.filter((session) => session.date === day);
          const list = (rows) => <SessionList sessions={rows} describe={describe} renderActions={renderActions} />;
          if (isMonth) {
            const selected = sessionsOf(date);
            return (
              <div className={styles.content} aria-busy={query.isPlaceholderData || undefined}>
                <div>
                  <MonthGrid date={date} today={today} sessionsOf={sessionsOf} nameOf={nameOf} onSelect={setDate} />
                  <Legend sessions={sessions} />
                </div>
                <section aria-label={`Buổi học ${formatFullDay(date)}`}>
                  <h4 className={styles.dayTitle}>{formatFullDay(date)}</h4>
                  {selected.length > 0 ? list(selected) : <p className={styles.none}>Không có buổi học trong ngày này.</p>}
                </section>
              </div>
            );
          }
          const busyDays = days.filter((day) => sessionsOf(day).length > 0);
          if (busyDays.length === 0 && !query.isPlaceholderData) return <EmptyState icon={CalendarOff} title="Tuần này không có buổi học" />;
          return (
            <ol className={styles.week} aria-busy={query.isPlaceholderData || undefined}>
              {days.map((day) => {
                const rows = sessionsOf(day);
                return (
                  <li key={day} className={cx(styles.weekDay, day === today && styles.isToday)}>
                    <h4 className={styles.dayTitle}>
                      {formatFullDay(day)}
                      {day === today && <span className={styles.todayMark}>Hôm nay</span>}
                    </h4>
                    {rows.length > 0 ? list(rows) : <p className={styles.none}>Không có buổi học</p>}
                  </li>
                );
              })}
            </ol>
          );
        }}
      </QueryView>
    </div>
  );
}
