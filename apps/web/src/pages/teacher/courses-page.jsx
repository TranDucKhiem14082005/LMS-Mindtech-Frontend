import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listCourses } from '../../features/courses/api/courses-api.js';
import { CourseCard, CourseGrid } from '../../features/courses/components/course-card.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { t } from '../../i18n/i18n.js';
import { COURSE_STATUS, toOptions } from '../../utils/labels.js';

const describeClasses = ({ classCount, activeClassCount, studentCount }) =>
  classCount ? t('{classCount} lớp ({activeClassCount} đang học), {studentCount} học sinh', { classCount, activeClassCount, studentCount }) : t('Chưa có lớp');

export function CoursesPage() {
  const { params, setParam } = useListParams({ q: '', status: '', sort: 'name' });
  const query = useListQuery(['courses', 'list'], params, listCourses);
  const hasFilter = Boolean(params.q || params.status);
  return (
    <>
      <PageHeader title={t('Khóa học')} />
      <FilterBar label={t('Lọc khóa học')}>
        <SearchField label={t('Tìm khóa học')} placeholder={t('Tên hoặc mã')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Trạng thái')} allLabel={t('Mọi trạng thái')} options={toOptions(COURSE_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={hasFilter ? t('Không có khóa học phù hợp') : t('Bạn chưa được phân công khóa học')}>{hasFilter ? t('Thử đổi từ khóa hoặc bộ lọc.') : t('Admin sẽ phân công khóa học cho bạn.')}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <CourseGrid>
              {data.map((course) => (
                <CourseCard key={course.id} course={course} to={`/teacher/courses/${course.id}`}>
                  <p>{describeClasses(course)}</p>
                  {course.status !== 'active' && (
                    <div>
                      <StatusBadge map={COURSE_STATUS} value={course.status} />
                    </div>
                  )}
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
