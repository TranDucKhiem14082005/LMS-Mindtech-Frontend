import { Link } from 'react-router-dom';
import { DataTable } from '../../../components/data-table.jsx';
import { StatusBadge } from '../../../components/badge.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import formStyles from '../../../components/form.module.css';
import { Pagination } from '../../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListParams } from '../../../hooks/use-list-params.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { formatDate } from '../../../utils/format.js';
import { ENROLLMENT_STATUS, identityOf, toOptions } from '../../../utils/labels.js';
import { listCourses } from '../../courses/api/courses-api.js';
import { listEnrollments } from '../api/enrollments-api.js';
import { EnrollmentActions } from './enrollment-actions.jsx';

const SORTS = [
  ['-createdAt', 'Mới đăng ký trước'],
  ['createdAt', 'Cũ trước'],
];

function CourseFilter(props) {
  const courses = useListQuery(['courses', 'options'], { pageSize: 100, sort: 'name' }, listCourses);
  return <FilterSelect label="Khóa học" allLabel="Mọi khóa học" options={(courses.data?.data ?? []).map(({ id, name }) => [id, name])} {...props} />;
}

export function EnrollmentList({ courseId, prefix = '' }) {
  const { params, setParam } = useListParams({ q: '', status: '', courseId: '', sort: '-createdAt' }, prefix);
  const query = useListQuery(['enrollments'], courseId ? { ...params, courseId } : params, listEnrollments);
  const hasFilter = Boolean(params.q || params.status || (!courseId && params.courseId));

  return (
    <>
      <FilterBar label="Lọc đăng ký">
        <SearchField label="Tìm học sinh" placeholder="Tên, email, tên tài khoản" value={params.q} onChange={(value) => setParam('q', value)} />
        {!courseId && <CourseFilter value={params.courseId} onChange={(value) => setParam('courseId', value)} />}
        <FilterSelect label="Trạng thái đăng ký" allLabel="Mọi trạng thái" options={toOptions(ENROLLMENT_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        <FilterSelect label="Sắp xếp" options={SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={hasFilter ? 'Không có đăng ký phù hợp' : 'Chưa có đăng ký nào'}>{hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Ghi nhận đăng ký rồi cấp quyền để học sinh vào học.'}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              caption="Danh sách đăng ký khóa học"
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'student',
                  header: 'Học sinh',
                  render: ({ student, course, grantedAt }) => (
                    <>
                      {grantedAt ? (
                        <Link to={`/admin/courses/${course.id}/students/${student.id}`} className={formStyles.strong}>
                          {student.fullName}
                        </Link>
                      ) : (
                        <strong>{student.fullName}</strong>
                      )}
                      <div className={formStyles.muted}>{identityOf(student)}</div>
                    </>
                  ),
                },
                ...(courseId ? [] : [{ key: 'course', header: 'Khóa học', render: ({ course }) => course.name }]),
                { key: 'status', header: 'Trạng thái', render: ({ status }) => <StatusBadge map={ENROLLMENT_STATUS} value={status} /> },
                { key: 'createdAt', lowPriority: true, header: 'Đăng ký', nowrap: true, render: ({ createdAt }) => formatDate(createdAt) },
                { key: 'actions', sticky: true, header: 'Thao tác', nowrap: true, render: (row) => <EnrollmentActions enrollment={row} onDeleted={() => data.length === 1 && params.page > 1 && setParam('page', params.page - 1)} /> },
              ]}
            />
            <Pagination meta={meta} unit="đăng ký" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
