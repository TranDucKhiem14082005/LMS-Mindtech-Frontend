import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { formatSlots } from '../../features/schedule/calendar-dates.js';
import { Calendar } from '../../features/schedule/components/calendar.jsx';
import { NextSession } from '../../features/schedule/components/next-session.jsx';
import { useCalendarState } from '../../features/schedule/hooks/use-calendar-state.js';
import { describeSession } from './describe-session.js';
import styles from './teacher-pages.module.css';
import { t } from '../../i18n/i18n.js';

// Nêu cả lớp chưa có giờ để giáo viên biết vì sao lịch trống.
function WeeklyClasses() {
  const classes = (useDashboard().data?.classes ?? []).filter(({ status }) => status !== 'finished');
  if (classes.length === 0) return null;
  return (
    <Section title={t('Giờ dạy mỗi tuần')} description={t('Lớp chưa có giờ thì chưa có buổi nào trong lịch.')}>
      <ul className={styles.rows}>
        {classes.map(({ id, name, course, weeklySlots = [] }) => (
          <li key={id} className={styles.row}>
            <div className={styles.rowMain}>
              <Link to={`/teacher/classes/${id}?tab=schedule`} className={styles.rowLink}>
                {name}
              </Link>
              <p className={styles.label}>{course.name}</p>
            </div>
            <span className={weeklySlots.length > 0 ? styles.times : styles.noTimes}>{weeklySlots.length > 0 ? formatSlots(weeklySlots) : t('Admin chưa đặt giờ học')}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function CalendarPage() {
  const state = useCalendarState();
  return (
    <>
      <PageHeader title={t('Lịch dạy')} lead={t('Các buổi của những lớp bạn dạy. Cần đổi lịch thì báo Admin.')} />
      <NextSession describe={describeSession} />
      <Calendar state={state} describe={describeSession} />
      <div className={styles.below}>
        <WeeklyClasses />
      </div>
    </>
  );
}
