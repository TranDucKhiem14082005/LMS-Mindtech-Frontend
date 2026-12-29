import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { LessonProgressBar } from '../../components/progress-bar.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listCourses } from '../../features/courses/api/courses-api.js';
import { CourseCard, CourseGrid } from '../../features/courses/components/course-card.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';

export function CoursesPage() {
  const { params, setParam } = useListParams();
  const query = useListQuery(['courses', 'list'], { ...params, sort: 'name' }, listCourses);
  return (
    <>
      <PageHeader title="Khóa học của em" />
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<EmptyState title="Em chưa có khóa học nào">Trung tâm sẽ mở khóa học cho em.</EmptyState>}>
        {({ data, meta }) => (
          <>
            <CourseGrid>
              {data.map((course, index) => (
                <CourseCard key={course.id} course={course} index={index} to={`/student/courses/${course.id}`}>
                  <LessonProgressBar progress={course.progress} label={`Tiến trình khóa ${course.name}`} />
                </CourseCard>
              ))}
            </CourseGrid>
            <Pagination meta={meta} unit="khóa học" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
