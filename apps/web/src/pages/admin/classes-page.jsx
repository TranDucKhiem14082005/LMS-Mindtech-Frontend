import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LockOpen, Plus } from 'lucide-react';
import { Badge, StatusBadge } from '../../components/badge.jsx';
import { Button, ButtonLink } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { ProgressBar } from '../../components/progress-bar.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { searchClasses } from '../../features/classes/api/classes-api.js';
import { ClassActions } from '../../features/classes/components/class-actions.jsx';
import { ClassFormDialog } from '../../features/classes/components/class-form-dialog.jsx';
import { CourseFilter } from '../../features/courses/components/course-filter.jsx';
import { formatSlots } from '../../features/schedule/calendar-dates.js';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { CLASS_STATUS, classTitle, toOptions } from '../../utils/labels.js';
import styles from './classes-page.module.css';

const NEEDS = [
  ['teacher', 'Chưa có giáo viên'],
  ['schedule', 'Chưa có giờ học'],
];
const pathOf = ({ id, course }) => `/admin/courses/${course.id}/classes/${id}`;
const orWarn = (courseClass, text, warning) => text || (courseClass.status === 'finished' ? '-' : <Badge tone="warm">{warning}</Badge>);

const COLUMNS = [
  {
    key: 'name',
    header: 'Lớp',
    render: (courseClass) => (
      <>
        <Link to={pathOf(courseClass)} className={styles.name}>
          {courseClass.name}
        </Link>
        <div className={formStyles.muted}>{courseClass.course.name}</div>
      </>
    ),
  },
  { key: 'status', header: 'Trạng thái', nowrap: true, render: ({ status }) => <StatusBadge map={CLASS_STATUS} value={status} /> },
  { key: 'teachers', header: 'Giáo viên', render: (courseClass) => orWarn(courseClass, courseClass.teachers.map(({ fullName }) => fullName).join(', '), 'Chưa có giáo viên') },
  { key: 'slots', header: 'Giờ học', render: (courseClass) => orWarn(courseClass, formatSlots(courseClass.weeklySlots), 'Chưa có giờ học') },
  { key: 'students', header: 'Học sinh', align: 'right', render: ({ studentCount }) => studentCount },
  {
    key: 'progress',
    header: 'Tiến độ',
    render: ({ name, openedLessonCount, lessonCount, averageCompletionPercent }) => (
      <>
        <span>
          Đã mở {openedLessonCount}/{lessonCount} bài
        </span>
        <ProgressBar label={`Hoàn thành trung bình của ${classTitle(name)}`} percent={averageCompletionPercent ?? 0} text={`Hoàn thành ${averageCompletionPercent ?? 0}%`} />
      </>
    ),
  },
  {
    key: 'actions',
    header: 'Thao tác',
    sticky: true,
    nowrap: true,
    render: (courseClass) => (
      <span className={formStyles.actions}>
        {courseClass.status === 'active' && (
          <ButtonLink to={`${pathOf(courseClass)}?tab=lessons`} icon={LockOpen} aria-label={`Mở bài cho ${classTitle(courseClass.name)}`}>
            Mở bài
          </ButtonLink>
        )}
        <ClassActions courseClass={courseClass} />
      </span>
    ),
  },
];

export function ClassesPage() {
  const { params, setParam } = useListParams({ q: '', courseId: '', status: '', needs: '' });
  const [isCreating, setIsCreating] = useState(false);
  const query = useListQuery(['classes', 'search'], params, searchClasses);
  const isFiltered = Boolean(params.q || params.courseId || params.status || params.needs);

  return (
    <>
      <PageHeader title="Lớp học">
        <Button variant="primary" icon={Plus} onClick={() => setIsCreating(true)}>
          Tạo lớp
        </Button>
      </PageHeader>
      <FilterBar label="Lọc lớp học">
        <SearchField label="Tìm kiếm" placeholder="Tên lớp, khóa hoặc giáo viên" value={params.q} onChange={(value) => setParam('q', value)} />
        <CourseFilter value={params.courseId} onChange={(value) => setParam('courseId', value)} />
        <FilterSelect label="Trạng thái" allLabel="Mọi trạng thái" options={toOptions(CLASS_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        <FilterSelect label="Cần xử lý" allLabel="Mọi lớp" options={NEEDS} value={params.needs} onChange={(value) => setParam('needs', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={isFiltered ? 'Không có lớp phù hợp' : 'Chưa có lớp học'}>{isFiltered ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Tạo lớp, chọn giáo viên rồi xếp học sinh vào lớp.'}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable isWide caption="Danh sách lớp học" busy={query.isPlaceholderData} rows={data} rowKey={({ id }) => id} columns={COLUMNS} />
            <Pagination meta={meta} unit="lớp" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {isCreating && <ClassFormDialog onClose={() => setIsCreating(false)} />}
    </>
  );
}
