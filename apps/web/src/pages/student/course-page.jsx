import { useParams } from 'react-router-dom';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { LessonProgressBar } from '../../components/progress-bar.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { CourseInfo } from '../../features/courses/components/course-info.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { StudentRoadmap } from '../../features/lessons/components/student-roadmap.jsx';
import { useLessons } from '../../features/lessons/hooks/use-lessons.js';
import { ClassLine, ClassNotice } from './class-line.jsx';
import styles from './student-pages.module.css';
import { t } from '../../i18n/i18n.js';

export function CoursePage() {
  const { courseId } = useParams();
  const course = useCourse(courseId);
  const lessons = useLessons(courseId);

  return (
    <QueryView query={course} errorAction={<ButtonLink to="/student/courses">{t('Về khóa học của em')}</ButtonLink>}>
      {(data) => (
        <>
          <PageHeader title={data.name} backTo="/student/courses" backLabel={t('Khóa học của em')} meta={data.class && <ClassLine courseClass={data.class} />}>
            <ButtonLink to={`/student/courses/${courseId}/progress`}>{t('Xem kết quả')}</ButtonLink>
          </PageHeader>
          <ClassNotice courseClass={data.class} />
          <div className={styles.progress}>
            <LessonProgressBar progress={data.progress} label={t('Tiến trình khóa học')} showPercent />
          </div>
          <CourseInfo course={data} />
          <Section title={t('Lộ trình')}>
            <QueryView query={lessons} isEmpty={(items) => items.length === 0} empty={<EmptyState title={t('Khóa học chưa có bài học')} />}>
              {(items) => <StudentRoadmap lessons={items} />}
            </QueryView>
          </Section>
        </>
      )}
    </QueryView>
  );
}
