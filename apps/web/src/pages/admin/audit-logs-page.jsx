import { StatusBadge } from '../../components/badge.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listAuditLogs } from '../../features/audit-logs/api/audit-logs-api.js';
import { CourseFilter } from '../../features/courses/components/course-filter.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { t } from '../../i18n/i18n.js';
import { formatDateTime } from '../../utils/format.js';
import { AUDIT_ACTIONS, toOptions } from '../../utils/labels.js';
import styles from './audit-logs-page.module.css';

// Đổi lớp mà không có lớp mới nghĩa là học sinh được đưa ra khỏi lớp.
const placeOf = (action, group) => group?.name ?? (action === 'student_class_changed' ? t('chưa xếp lớp') : null);

export function AuditLogsPage() {
  const { params, setParam } = useListParams({ q: '', action: '', courseId: '' });
  const query = useListQuery(['audit-logs'], params, listAuditLogs);
  const hasFilter = Boolean(params.q || params.action || params.courseId);

  return (
    <>
      <PageHeader title={t('Nhật ký')} lead={t('Ai đã cấp quyền, xếp lớp, phân công, mở hoặc khóa bài, và vào lúc nào.')} />
      <FilterBar label={t('Lọc nhật ký')}>
        <SearchField label={t('Tìm theo tên')} placeholder={t('Tên người dùng')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Thao tác')} allLabel={t('Mọi thao tác')} options={toOptions(AUDIT_ACTIONS)} value={params.action} onChange={(value) => setParam('action', value)} />
        <CourseFilter value={params.courseId} onChange={(value) => setParam('courseId', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={hasFilter ? t('Không có nhật ký phù hợp') : t('Chưa có nhật ký')}>{hasFilter ? t('Thử đổi từ khóa hoặc bộ lọc.') : t('Các lần cấp quyền, xếp lớp, phân công, mở và khóa bài sẽ hiện ở đây.')}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              caption={t('Nhật ký thao tác')}
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                { key: 'action', header: t('Thao tác'), render: ({ action }) => <div className={styles.action}><StatusBadge map={AUDIT_ACTIONS} value={action} /></div> },
                {
                  key: 'subject',
                  header: t('Đối tượng'),
                  render: ({ action, target, lesson, course, class: group }) => (
                    <>
                      <strong>{target?.fullName ?? lesson?.title ?? '-'}</strong>
                      {(course || group) && <div className={formStyles.muted}>{[course?.name, placeOf(action, group)].filter(Boolean).join(' - ')}</div>}
                    </>
                  ),
                },
                { key: 'actor', header: t('Người thực hiện'), render: ({ actor }) => actor?.fullName ?? '-' },
                { key: 'createdAt', header: t('Thời điểm'), render: ({ createdAt }) => formatDateTime(createdAt) },
              ]}
            />
            <Pagination meta={meta} unit={t('thao tác')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
