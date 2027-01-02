import { Plus } from 'lucide-react';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { LessonProgressBar } from '../../components/progress-bar.jsx';
import { QueryView } from '../../components/states.jsx';
import { listCourses } from '../../features/courses/api/courses-api.js';
import { CourseCard, CourseGrid } from '../../features/courses/components/course-card.jsx';
import { NoCourses } from '../../features/courses/components/no-courses.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { ClassLine } from './class-line.jsx';
import { t } from '../../i18n/i18n.js';

export function CoursesPage() {
  const { params, setParam } = useListParams();
  const query = useListQuery(['courses', 'list'], { ...params, sort: 'name' }, listCourses);
  return (
    <>
      <PageHeader title={t('Khóa học của em')}>
        <ButtonLink icon={Plus} to="/student/courses/register">
          {t('Đăng ký khóa học')}
        </ButtonLink>
      </PageHeader>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<NoCourses />}>
        {({ data, meta }) => (
          <>
            <CourseGrid>
              {data.map((course) => (
                <CourseCard key={course.id} course={course} to={`/student/courses/${course.id}`}>
                  <ClassLine courseClass={course.class} />
                  <LessonProgressBar progress={course.progress} label={t('Tiến trình khóa {name}', { name: course.name })} />
                </CourseCard>
              ))}
            </CourseGrid>
            <Pagination meta={meta} unit={t('khóa học')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
