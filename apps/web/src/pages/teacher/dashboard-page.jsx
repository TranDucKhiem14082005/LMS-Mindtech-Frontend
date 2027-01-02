import { Link } from 'react-router-dom';
import { Badge } from '../../components/badge.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { TEACHER_TODO, TodoList } from '../../features/dashboard/components/todo-list.jsx';
import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { NextSession } from '../../features/schedule/components/next-session.jsx';
import { ClassCards } from './class-cards.jsx';
import { describeSession } from './describe-session.js';
import styles from './teacher-pages.module.css';
import { t } from '../../i18n/i18n.js';

function CoursesWithoutClass({ courses }) {
  return (
    <ul className={styles.rows}>
      {courses.map(({ id, code, name }) => (
        <li key={id} className={styles.row}>
          <div className={styles.rowMain}>
            <Link to={`/teacher/courses/${id}`} className={styles.rowLink}>
              {name}
            </Link>
            <p className={styles.label}>{code}</p>
          </div>
          <Badge>{t('Chưa có lớp')}</Badge>
        </li>
      ))}
    </ul>
  );
}

function ClassSections({ classes, coursesWithoutClass, pendingEssays, pendingSubmissions }) {
  const byStatus = (status) => classes.filter((item) => item.status === status);
  const active = byStatus('active');
  const upcoming = byStatus('upcoming');
  const finished = byStatus('finished');
  return (
    <>
      {pendingEssays + pendingSubmissions > 0 && (
        <Section title={t('Việc cần làm')}>
          <TodoList todo={{ pendingEssays, pendingSubmissions }} types={TEACHER_TODO} />
        </Section>
      )}
      <Section title={t('Lớp đang dạy')}>{active.length > 0 ? <ClassCards classes={active} showCourse /> : <p>{t('Bạn chưa có lớp nào đang học.')}</p>}</Section>
      {upcoming.length > 0 && (
        <Section title={t('Lớp sắp khai giảng')} description={t('Lớp bắt đầu học thì mới mở bài được.')}>
          <ClassCards classes={upcoming} showCourse />
        </Section>
      )}
      {coursesWithoutClass.length > 0 && (
        <Section title={t('Khóa học chưa có lớp')} description={t('Admin giao lớp cho bạn xong thì mới mở bài được.')}>
          <CoursesWithoutClass courses={coursesWithoutClass} />
        </Section>
      )}
      {finished.length > 0 && (
        <Section title={t('Lớp đã kết thúc')}>
          <ClassCards classes={finished} showCourse />
        </Section>
      )}
    </>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const query = useDashboard();
  return (
    <>
      <PageHeader title={t('Xin chào, {fullName}', { fullName: user.fullName })} documentTitle={t('Tổng quan')} lead={t('Chọn lớp để mở bài và theo dõi học sinh.')} banner />
      <NextSession describe={describeSession} to="/teacher/calendar" linkText={t('Xem lịch dạy')} />
      <QueryView
        query={query}
        isEmpty={({ classes, coursesWithoutClass }) => classes.length + coursesWithoutClass.length === 0}
        empty={<EmptyState title={t('Bạn chưa được giao lớp nào')}>{t('Admin sẽ phân công khóa học và lớp cho bạn.')}</EmptyState>}
      >
        {(data) => <ClassSections {...data} />}
      </QueryView>
    </>
  );
}
