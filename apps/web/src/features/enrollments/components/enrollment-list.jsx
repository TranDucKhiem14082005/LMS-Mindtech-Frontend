import { Link } from 'react-router-dom';
import { Button } from '../../../components/button.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import formStyles from '../../../components/form.module.css';
import { Pagination } from '../../../components/pagination.jsx';
import { QuickViews } from '../../../components/quick-views.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListParams } from '../../../hooks/use-list-params.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { t } from '../../../i18n/i18n.js';
import { formatDate } from '../../../utils/format.js';
import { ENROLLMENT_STATUS, identityOf } from '../../../utils/labels.js';
import { CourseFilter } from '../../courses/components/course-filter.jsx';
import { listEnrollments } from '../api/enrollments-api.js';
import { useEnrollmentCounts } from '../hooks/use-enrollment-counts.js';
import styles from './enrollments.module.css';
import { EnrollmentActions } from './enrollment-actions.jsx';
import { CourseAndClass, EnrollmentClass, EnrollmentStatus } from './enrollment-status.jsx';

const SORTS = [
  ['-createdAt', t('Mới đăng ký trước')],
  ['createdAt', t('Cũ trước')],
];
const VIEWS = [
  { id: 'all', text: t('Tất cả'), filter: {}, empty: t('Chưa có đăng ký nào') },
  { id: 'pending', text: t('Chờ xử lý'), filter: { status: 'pending' }, empty: t('Không còn đăng ký chờ xử lý') },
  { id: 'confirmed', text: t('Chờ cấp quyền'), filter: { status: 'confirmed' }, empty: t('Không còn đăng ký chờ cấp quyền') },
  { id: 'unassigned', text: t('Chưa xếp lớp'), filter: { unassigned: 'true' }, empty: t('Mọi học sinh đang học đã có lớp') },
  { id: 'granted', text: t('Đang học', { context: 'class' }), filter: { status: 'granted' }, empty: t('Chưa có học sinh đang học') },
];
const TO_DO = ['pending', 'confirmed', 'unassigned'];
const TO_DO_FILTERS = TO_DO.map((view) => VIEWS.find(({ id }) => id === view).filter);
const STOPPED = ['rejected', 'cancelled', 'revoked'].map((status) => [status, ENROLLMENT_STATUS[status].label]);

export function EnrollmentList({ courseId, prefix = '' }) {
  const { params, setParam } = useListParams({ q: '', status: '', unassigned: '', courseId: '', sort: '-createdAt' }, prefix);
  const view = (params.unassigned === 'true' && VIEWS.find(({ id }) => id === 'unassigned')) || VIEWS.find(({ id }) => id === params.status) || VIEWS[0];
  const { status, unassigned: _unassigned, ...rest } = params;
  const request = { ...rest, ...(view.id === 'all' ? { status } : view.filter), ...(courseId && { courseId }) };
  const query = useListQuery(['enrollments', 'list'], request, listEnrollments);
  const counts = useEnrollmentCounts(TO_DO_FILTERS, courseId);
  const hasFilter = Boolean(params.q || (view.id === 'all' && status) || (!courseId && params.courseId));
  const isPastEnd = params.page > 1;

  const empty = isPastEnd ? (
    <EmptyState title={t('Trang này không còn đăng ký')} action={<Button onClick={() => setParam('page', 1)}>{t('Về trang đầu')}</Button>} />
  ) : (
    <EmptyState title={hasFilter ? t('Không có đăng ký phù hợp') : view.empty}>
      {hasFilter ? t('Thử đổi từ khóa hoặc bộ lọc.') : view.id === 'all' && t('Thêm học sinh vào khóa để bắt đầu.')}
    </EmptyState>
  );

  return (
    <>
      <QuickViews
        label={t('Xem đăng ký theo việc cần làm')}
        prefix={prefix}
        current={view.id}
        views={VIEWS.map(({ id, text, filter }) => ({ id, text, count: counts[TO_DO.indexOf(id)], params: { status: '', unassigned: '', ...filter } }))}
      />
      <FilterBar label={t('Lọc đăng ký')}>
        <SearchField label={t('Tìm học sinh')} placeholder={t('Tên, email, tên tài khoản')} value={params.q} onChange={(value) => setParam('q', value)} />
        {!courseId && <CourseFilter value={params.courseId} onChange={(value) => setParam('courseId', value)} />}
        {view.id === 'all' && <FilterSelect label={t('Đăng ký đã dừng')} allLabel={t('Không lọc')} options={STOPPED} value={status} onChange={(value) => setParam('status', value)} />}
        <FilterSelect label={t('Sắp xếp')} options={SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={empty}>
        {({ data, meta }) => (
          <>
            <DataTable
              isWide
              caption={t('Danh sách đăng ký khóa học')}
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'student',
                  header: t('Học sinh'),
                  render: ({ student }) => (
                    <>
                      <Link to={`/admin/users/${student.id}`} className={formStyles.strong}>
                        {student.fullName}
                      </Link>
                      <div className={`${formStyles.muted} ${styles.identity}`}>{identityOf(student)}</div>
                    </>
                  ),
                },
                courseId
                  ? { key: 'class', header: t('Lớp'), render: (row) => <EnrollmentClass enrollment={row} /> }
                  : { key: 'course', header: t('Khóa và lớp'), render: (row) => <CourseAndClass enrollment={row} /> },
                { key: 'status', header: t('Trạng thái'), render: (row) => <EnrollmentStatus enrollment={row} /> },
                { key: 'createdAt', wideOnly: true, header: t('Đăng ký', { context: 'date' }), nowrap: true, render: ({ createdAt }) => formatDate(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  hideHeader: true,
                  header: t('Thao tác'),
                  render: (row) => <EnrollmentActions enrollment={row} onDeleted={() => data.length === 1 && params.page > 1 && setParam('page', params.page - 1)} />,
                },
              ]}
            />
            <Pagination meta={meta} unit={t('đăng ký')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
