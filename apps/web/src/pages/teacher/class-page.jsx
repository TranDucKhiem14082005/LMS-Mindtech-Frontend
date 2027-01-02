import { useParams, useSearchParams } from 'react-router-dom';
import { Alert } from '../../components/alert.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { Section } from '../../components/section.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { useClass } from '../../features/classes/hooks/use-classes.js';
import { TeacherRoadmap } from '../../features/lessons/components/teacher-roadmap.jsx';
import { useLessons } from '../../features/lessons/hooks/use-lessons.js';
import { LessonStatsTable } from '../../features/progress/components/lesson-stats-table.jsx';
import { StudentProgressList } from '../../features/progress/components/student-progress-list.jsx';
import { useLessonStats } from '../../features/progress/hooks/use-progress.js';
import { Calendar } from '../../features/schedule/components/calendar.jsx';
import { WeeklySlots } from '../../features/schedule/components/weekly-slots.jsx';
import { useCalendarState } from '../../features/schedule/hooks/use-calendar-state.js';
import { t } from '../../i18n/i18n.js';
import { formatPercent, formatPeriod } from '../../utils/format.js';
import { CLASS_STATUS } from '../../utils/labels.js';
import { describeSession } from './describe-session.js';
import styles from './teacher-pages.module.css';

const NOT_ACTIVE = {
  upcoming: t('Lớp chưa bắt đầu học nên chưa mở bài được. Khi Admin chuyển lớp sang Đang học, nút Mở bài sẽ hiện ở lộ trình.'),
  finished: t('Lớp đã kết thúc nên không mở thêm bài được. Học sinh vẫn xem lại các bài đã mở.'),
};

function RoadmapTab({ courseClass }) {
  const { id, course } = courseClass;
  const query = useLessons(course.id, id);
  const stats = useLessonStats(course.id, id);
  return (
    <>
      {NOT_ACTIVE[courseClass.status] && <Alert className={styles.notice}>{NOT_ACTIVE[courseClass.status]}</Alert>}
      <QueryView query={query} isEmpty={(lessons) => lessons.length === 0} empty={<EmptyState title={t('Khóa học chưa có bài học')}>{t('Admin đang soạn lộ trình.')}</EmptyState>}>
        {(lessons) => <TeacherRoadmap lessons={lessons} stats={stats.data} courseClass={courseClass} />}
      </QueryView>
    </>
  );
}

function ClassFacts({ courseClass }) {
  const facts = [
    [t('Sĩ số'), courseClass.studentCount],
    [t('Bài đã mở'), `${courseClass.openedLessonCount}/${courseClass.lessonCount}`],
    [t('Tiến độ TB'), formatPercent(courseClass.averageCompletionPercent)],
    [t('Điểm ôn tập TB'), formatPercent(courseClass.averageBestPercent)],
  ];
  return (
    <dl className={styles.facts}>
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ScheduleTab({ courseClass }) {
  const state = useCalendarState();
  return (
    <>
      <Section title={t('Giờ học mỗi tuần')} description={t('Admin đặt lịch. Cần đổi buổi thì báo Admin.')}>
        <WeeklySlots slots={courseClass.weeklySlots ?? []} emptyText={t('Admin chưa đặt giờ học cho lớp này nên chưa có buổi nào trong lịch.')} />
      </Section>
      <Section title={t('Lịch các buổi')}>
        <Calendar state={state} classId={courseClass.id} describe={describeSession} nameOf={({ endTime }) => `- ${endTime}`} />
      </Section>
    </>
  );
}

const TAB_IDS = ['lessons', 'schedule', 'students', 'stats'];

export function ClassPage() {
  const { classId } = useParams();
  const [searchParams] = useSearchParams();
  const query = useClass(classId);
  const requested = searchParams.get('tab');
  const tab = TAB_IDS.includes(requested) ? requested : 'lessons';

  return (
    <QueryView query={query} errorAction={<ButtonLink to="/teacher">{t('Về trang tổng quan')}</ButtonLink>}>
      {(courseClass) => {
        const { course, name, status, teachers, studentCount, note } = courseClass;
        return (
          <>
            <PageHeader
              title={name}
              documentTitle={`${name} - ${course.name}`}
              backTo={`/teacher/courses/${course.id}`}
              backLabel={course.name}
              meta={
                <>
                  <StatusBadge map={CLASS_STATUS} value={status} />
                  <span>{formatPeriod(courseClass)}</span>
                  <span>{t('Giáo viên: {teachers}', { teachers: teachers.map(({ fullName }) => fullName).join(', ') })}</span>
                </>
              }
            />
            <ClassFacts courseClass={courseClass} />
            {note && (
              <Alert className={styles.notice}>
                <p className={styles.note}>{note}</p>
              </Alert>
            )}
            <TabNav
              label={t('Nội dung lớp học')}
              current={tab}
              tabs={[
                { id: 'lessons', text: t('Lộ trình') },
                { id: 'schedule', text: t('Lịch dạy') },
                { id: 'students', text: t('Học sinh', { context: 'many' }), count: studentCount },
                { id: 'stats', text: t('Thống kê bài') },
              ]}
            />
            {tab === 'lessons' && <RoadmapTab courseClass={courseClass} />}
            {tab === 'schedule' && <ScheduleTab courseClass={courseClass} />}
            {tab === 'students' && <StudentProgressList courseId={course.id} classId={classId} basePath={`/teacher/courses/${course.id}/students`} />}
            {tab === 'stats' && <LessonStatsTable courseId={course.id} classId={classId} />}
          </>
        );
      }}
    </QueryView>
  );
}
