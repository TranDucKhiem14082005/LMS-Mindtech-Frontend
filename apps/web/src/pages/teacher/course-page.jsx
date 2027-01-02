import { useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/badge.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useClasses } from '../../features/classes/hooks/use-classes.js';
import { CourseInfo } from '../../features/courses/components/course-info.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { TeacherRoadmap } from '../../features/lessons/components/teacher-roadmap.jsx';
import { useLessons } from '../../features/lessons/hooks/use-lessons.js';
import { useLessonStats } from '../../features/progress/hooks/use-progress.js';
import { t } from '../../i18n/i18n.js';
import { COURSE_STATUS } from '../../utils/labels.js';
import { ClassCards } from './class-cards.jsx';

function CourseClasses({ courseId }) {
  const query = useClasses(courseId);
  return (
    <Section title={t('Lớp bạn dạy')} description={t('Chọn lớp để mở bài và xem học sinh.')}>
      <QueryView query={query} isEmpty={(classes) => classes.length === 0} empty={<EmptyState title={t('Chưa có lớp')}>{t('Admin giao lớp của khóa này cho bạn xong thì mới mở bài được.')}</EmptyState>}>
        {(classes) => <ClassCards classes={classes} />}
      </QueryView>
    </Section>
  );
}

function CourseRoadmap({ courseId }) {
  const query = useLessons(courseId);
  const stats = useLessonStats(courseId);
  return (
    <Section title={t('Lộ trình')} description={t('Mở bài theo từng lớp, ở trang lớp hoặc trang bài học.')}>
      <QueryView query={query} isEmpty={(lessons) => lessons.length === 0} empty={<EmptyState title={t('Khóa học chưa có bài học')}>{t('Admin đang soạn lộ trình.')}</EmptyState>}>
        {(lessons) => <TeacherRoadmap lessons={lessons} stats={stats.data} />}
      </QueryView>
    </Section>
  );
}

export function CoursePage() {
  const { courseId } = useParams();
  const query = useCourse(courseId);

  return (
    <QueryView query={query} errorAction={<ButtonLink to="/teacher/courses">{t('Về danh sách khóa học')}</ButtonLink>}>
      {(course) => (
        <>
          <PageHeader
            title={course.name}
            backTo="/teacher/courses"
            backLabel={t('Khóa học')}
            meta={
              <>
                <span>{course.code}</span>
                <span>{t('{lessonCount} bài', { lessonCount: course.lessonCount })}</span>
                {course.canManageQuestions && <span>{t('Được soạn câu hỏi ôn tập')}</span>}
                {course.status !== 'active' && <StatusBadge map={COURSE_STATUS} value={course.status} />}
              </>
            }
          />
          <CourseInfo course={course} />
          <CourseClasses courseId={courseId} />
          <CourseRoadmap courseId={courseId} />
        </>
      )}
    </QueryView>
  );
}
