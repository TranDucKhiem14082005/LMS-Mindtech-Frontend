import { Link } from 'react-router-dom';
import { Badge } from '../../../components/badge.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { ExportButton } from '../../../components/export-button.jsx';
import { CheckboxField } from '../../../components/fields.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import formStyles from '../../../components/form.module.css';
import { Pagination } from '../../../components/pagination.jsx';
import { LessonProgressBar } from '../../../components/progress-bar.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListParams } from '../../../hooks/use-list-params.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { t } from '../../../i18n/i18n.js';
import { formatPercent } from '../../../utils/format.js';
import { identityOf, PROGRESS_LABELS, toOptions } from '../../../utils/labels.js';
import { exportCourseStudents, listCourseStudents } from '../api/progress-api.js';
import styles from './progress-detail.module.css';

function emptyText({ hasFilter, classId, unassigned }) {
  if (hasFilter) return [t('Không có học sinh phù hợp'), t('Thử đổi từ khóa hoặc bộ lọc.')];
  if (unassigned) return [t('Không còn học sinh chờ xếp lớp'), t('Học sinh được cấp quyền mà chưa có lớp sẽ hiện ở đây.')];
  if (classId) return [t('Lớp chưa có học sinh'), t('Học sinh hiện ở đây sau khi Admin xếp vào lớp.')];
  return [t('Khóa học chưa có học sinh'), t('Học sinh hiện ở đây sau khi Admin cấp quyền vào khóa.')];
}

export function StudentProgressList({ courseId, basePath, isAdmin = false, classId, unassigned = false, renderActions }) {
  const { params, setParam } = useListParams({ q: '', progress: '', includeRevoked: '' });
  const { includeRevoked, ...rest } = params;
  const request = {
    ...rest,
    ...(classId && { classId }),
    ...(unassigned && { unassigned: true }),
    ...(isAdmin && includeRevoked === 'true' && { includeRevoked: true }),
  };
  const query = useListQuery(['students', courseId, classId ?? (unassigned ? 'unassigned' : 'all')], request, (page, signal) => listCourseStudents(courseId, page, signal));
  const { page: _page, ...filters } = request;
  const [emptyTitle, emptyHint] = emptyText({ hasFilter: Boolean(params.q || params.progress), classId, unassigned });

  return (
    <>
      <FilterBar label={t('Lọc học sinh')}>
        <SearchField label={t('Tìm học sinh')} placeholder={t('Tên, email, tên tài khoản')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Tiến trình')} allLabel={t('Mọi tiến trình')} options={toOptions(PROGRESS_LABELS)} value={params.progress} onChange={(value) => setParam('progress', value)} />
      </FilterBar>
      {isAdmin && (
        <div className={formStyles.toolbar}>
          <CheckboxField label={t('Gồm cả học sinh đã thu hồi quyền')} checked={includeRevoked === 'true'} onChange={(event) => setParam('includeRevoked', event.target.checked ? 'true' : '')} />
          <ExportButton fallbackName="tien-trinh-hoc-sinh.csv" fetchFile={() => exportCourseStudents(courseId, filters)} />
        </div>
      )}
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={emptyTitle}>{emptyHint}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              isWide
              caption={t('Tiến trình học sinh')}
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ student }) => student.id}
              columns={[
                {
                  key: 'student',
                  header: t('Học sinh'),
                  render: ({ student, enrollmentStatus }) => (
                    <>
                      <span className={formStyles.inline}>
                        <Link to={`${basePath}/${student.id}`} className={styles.name}>
                          {student.fullName}
                        </Link>
                        {enrollmentStatus === 'revoked' && <Badge tone="error">{t('Đã thu hồi')}</Badge>}
                      </span>
                      <div className={formStyles.muted}>{identityOf(student)}</div>
                    </>
                  ),
                },
                !classId && { key: 'class', header: t('Lớp'), render: ({ class: courseClass }) => courseClass?.name ?? <Badge tone="warm">{t('Chưa xếp lớp')}</Badge> },
                {
                  key: 'progress',
                  header: t('Bài đã xong'),
                  render: ({ student, progress, latestLesson }) => (
                    <div className={styles.bar}>
                      <LessonProgressBar progress={progress} label={t('Tiến trình của {fullName}', { fullName: student.fullName })} showPercent />
                      {latestLesson !== undefined && <div className={formStyles.muted}>{latestLesson ? t('Đang tới bài {position}. {name}', { position: latestLesson.position, name: latestLesson.title }) : t('Chưa vào học bài nào')}</div>}
                    </div>
                  ),
                },
                { key: 'score', header: t('Điểm ôn tập TB'), align: 'right', render: ({ averageBestPercent }) => formatPercent(averageBestPercent) },
                renderActions && { key: 'actions', sticky: true, menuOnly: true, header: t('Thao tác'), nowrap: true, render: renderActions },
              ].filter(Boolean)}
            />
            <Pagination meta={meta} unit={t('học sinh')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
