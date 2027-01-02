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
import { t } from '../../i18n/i18n.js';
import { CLASS_STATUS, classTitle, toOptions } from '../../utils/labels.js';
import styles from './classes-page.module.css';

const NEEDS = [
  ['teacher', t('Chưa có giáo viên')],
  ['schedule', t('Chưa có giờ học')],
];
const pathOf = ({ id, course }) => `/admin/courses/${course.id}/classes/${id}`;
const orWarn = (courseClass, text, warning) => text || (courseClass.status === 'finished' ? '-' : <Badge tone="warm">{warning}</Badge>);

const COLUMNS = [
  {
    key: 'name',
    header: t('Lớp'),
    render: (courseClass) => (
      <>
        <Link to={pathOf(courseClass)} className={styles.name}>
          {courseClass.name}
        </Link>
        <div className={formStyles.muted}>{courseClass.course.name}</div>
      </>
    ),
  },
  { key: 'status', header: t('Trạng thái'), nowrap: true, render: ({ status }) => <StatusBadge map={CLASS_STATUS} value={status} /> },
  { key: 'teachers', header: t('Giáo viên', { context: 'many' }), render: (courseClass) => orWarn(courseClass, courseClass.teachers.map(({ fullName }) => fullName).join(', '), t('Chưa có giáo viên')) },
  { key: 'slots', header: t('Giờ học'), render: (courseClass) => orWarn(courseClass, formatSlots(courseClass.weeklySlots), t('Chưa có giờ học')) },
  { key: 'students', header: t('Học sinh', { context: 'many' }), align: 'right', render: ({ studentCount }) => studentCount },
  {
    key: 'progress',
    header: t('Tiến độ'),
    render: ({ name, openedLessonCount, lessonCount, averageCompletionPercent }) => (
      <>
        <span>
          {t('Đã mở {openedLessonCount}/{lessonCount} bài', { openedLessonCount, lessonCount })}
        </span>
        <ProgressBar label={t('Hoàn thành trung bình của {name}', { name: classTitle(name) })} percent={averageCompletionPercent ?? 0} text={t('Hoàn thành {averageCompletionPercent}%', { averageCompletionPercent: averageCompletionPercent ?? 0 })} />
      </>
    ),
  },
  {
    key: 'actions',
    header: t('Thao tác'),
    sticky: true,
    nowrap: true,
    render: (courseClass) => (
      <span className={formStyles.actions}>
        {courseClass.status === 'active' && (
          <ButtonLink to={`${pathOf(courseClass)}?tab=lessons`} icon={LockOpen} aria-label={t('Mở bài cho {name}', { name: classTitle(courseClass.name) })}>
            {t('Mở bài')}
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
      <PageHeader title={t('Lớp học')}>
        <Button variant="primary" icon={Plus} onClick={() => setIsCreating(true)}>
          {t('Tạo lớp')}
        </Button>
      </PageHeader>
      <FilterBar label={t('Lọc lớp học')}>
        <SearchField label={t('Tìm kiếm')} placeholder={t('Tên lớp, khóa hoặc giáo viên')} value={params.q} onChange={(value) => setParam('q', value)} />
        <CourseFilter value={params.courseId} onChange={(value) => setParam('courseId', value)} />
        <FilterSelect label={t('Trạng thái')} allLabel={t('Mọi trạng thái')} options={toOptions(CLASS_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        <FilterSelect label={t('Cần xử lý')} allLabel={t('Mọi lớp')} options={NEEDS} value={params.needs} onChange={(value) => setParam('needs', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={isFiltered ? t('Không có lớp phù hợp') : t('Chưa có lớp học')}>{isFiltered ? t('Thử đổi từ khóa hoặc bộ lọc.') : t('Tạo lớp, chọn giáo viên rồi xếp học sinh vào lớp.')}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable isWide caption={t('Danh sách lớp học')} busy={query.isPlaceholderData} rows={data} rowKey={({ id }) => id} columns={COLUMNS} />
            <Pagination meta={meta} unit={t('lớp')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {isCreating && <ClassFormDialog onClose={() => setIsCreating(false)} />}
    </>
  );
}
