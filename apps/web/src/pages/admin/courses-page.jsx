import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { StatusBadge } from '../../components/badge.jsx';
import { ButtonLink, IconButton } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listCourses } from '../../features/courses/api/courses-api.js';
import { CourseThumbnail } from '../../features/courses/components/course-thumbnail.jsx';
import { CourseViewDialog } from '../../features/courses/components/course-view-dialog.jsx';
import { DeleteCourseDialog } from '../../features/courses/components/delete-course-dialog.jsx';
import { useCategories } from '../../features/courses/hooks/use-course.js';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDate } from '../../utils/format.js';
import { COURSE_STATUS, NAME_SORTS, toOptions } from '../../utils/labels.js';

export function CoursesPage() {
  const { params, setParam } = useListParams({ q: '', status: '', category: '', sort: '-createdAt' });
  const query = useListQuery(['courses', 'list'], params, listCourses);
  const categories = useCategories();
  const [{ dialog, target }, setOpen] = useState({});
  const navigate = useNavigate();
  const close = () => setOpen({});
  const stepBackIfEmpty = () => query.data?.data.length === 1 && params.page > 1 && setParam('page', params.page - 1);
  const hasFilter = Boolean(params.q || params.status || params.category);

  return (
    <>
      <PageHeader title="Khóa học">
        <ButtonLink to="/admin/courses/new" variant="primary" icon={Plus}>
          Tạo khóa học
        </ButtonLink>
      </PageHeader>
      <FilterBar label="Lọc khóa học">
        <SearchField label="Tìm kiếm" placeholder="Tên hoặc mã khóa học" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Trạng thái" allLabel="Mọi trạng thái" options={toOptions(COURSE_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        <FilterSelect label="Danh mục" allLabel="Mọi danh mục" options={(categories.data ?? []).map((name) => [name, name])} value={params.category} onChange={(value) => setParam('category', value)} />
        <FilterSelect label="Sắp xếp" options={NAME_SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={hasFilter ? 'Không có khóa học phù hợp' : 'Chưa có khóa học'}>{hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Tạo khóa học đầu tiên để soạn lộ trình.'}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              caption="Danh sách khóa học"
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'name',
                  header: 'Khóa học',
                  render: (course) => (
                    <span className={formStyles.person}>
                      <CourseThumbnail course={course} small />
                      <span>
                        <Link to={`/admin/courses/${course.id}`} className={formStyles.strong}>
                          {course.name}
                        </Link>
                        <span className={formStyles.muted}>
                          <br />
                          {course.code}
                          {course.category && ` - ${course.category}`}
                        </span>
                      </span>
                    </span>
                  ),
                },
                { key: 'status', header: 'Trạng thái', render: ({ status }) => <StatusBadge map={COURSE_STATUS} value={status} /> },
                { key: 'isPublic', lowPriority: true, header: 'Công khai', render: ({ isPublic }) => (isPublic ? 'Có' : 'Không') },
                { key: 'lessons', header: 'Bài đã mở', align: 'right', render: ({ openedLessonCount, lessonCount }) => `${openedLessonCount}/${lessonCount}` },
                { key: 'students', header: 'Học sinh', align: 'right', render: ({ studentCount }) => studentCount },
                { key: 'createdAt', wideOnly: true, header: 'Ngày tạo', nowrap: true, render: ({ createdAt }) => formatDate(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  header: 'Thao tác',
                  hideHeader: true,
                  align: 'right',
                  nowrap: true,
                  render: (course) => (
                    <>
                      <IconButton icon={Eye} label={`Xem: ${course.name}`} onClick={() => setOpen({ dialog: 'view', target: course })} />{' '}
                      <IconButton icon={Pencil} label={`Sửa: ${course.name}`} onClick={() => navigate(`/admin/courses/${course.id}/edit`)} />{' '}
                      <IconButton icon={Trash2} label={`Xóa: ${course.name}`} onClick={() => setOpen({ dialog: 'delete', target: course })} />
                    </>
                  ),
                },
              ]}
            />
            <Pagination meta={meta} unit="khóa học" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {dialog === 'view' && <CourseViewDialog course={target} onClose={close} />}
      {dialog === 'delete' && <DeleteCourseDialog course={target} onDeleted={stepBackIfEmpty} onClose={close} />}
    </>
  );
}
