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
import { formatPercent } from '../../../utils/format.js';
import { identityOf, PROGRESS_LABELS, toOptions } from '../../../utils/labels.js';
import { exportCourseStudents, listCourseStudents } from '../api/progress-api.js';

export function StudentProgressList({ courseId, basePath, isAdmin = false }) {
  const { params, setParam } = useListParams({ q: '', progress: '', includeRevoked: '' });
  const { includeRevoked, ...rest } = params;
  const request = isAdmin && includeRevoked === 'true' ? { ...rest, includeRevoked: true } : rest;
  const query = useListQuery(['students', courseId], request, (page, signal) => listCourseStudents(courseId, page, signal));
  const { page: _page, ...filters } = request;
  const hasFilter = Boolean(params.q || params.progress);

  return (
    <>
      <FilterBar label="Lọc học sinh">
        <SearchField label="Tìm học sinh" placeholder="Tên, email, tên tài khoản" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Tiến trình" allLabel="Mọi tiến trình" options={toOptions(PROGRESS_LABELS)} value={params.progress} onChange={(value) => setParam('progress', value)} />
      </FilterBar>
      {isAdmin && (
        <div className={formStyles.toolbar}>
          <CheckboxField label="Gồm cả học sinh đã thu hồi quyền" checked={includeRevoked === 'true'} onChange={(event) => setParam('includeRevoked', event.target.checked ? 'true' : '')} />
          <ExportButton fallbackName="tien-trinh-hoc-sinh.csv" fetchFile={() => exportCourseStudents(courseId, filters)} />
        </div>
      )}
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={hasFilter ? 'Không có học sinh phù hợp' : 'Khóa học chưa có học sinh'}>{hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Học sinh hiện ở đây sau khi Admin cấp quyền vào khóa.'}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              caption="Tiến trình học sinh"
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ student }) => student.id}
              columns={[
                {
                  key: 'student',
                  header: 'Học sinh',
                  render: ({ student, enrollmentStatus }) => (
                    <>
                      <span className={formStyles.inline}>
                        <Link to={`${basePath}/${student.id}`} className={formStyles.strong}>
                          {student.fullName}
                        </Link>
                        {enrollmentStatus === 'revoked' && <Badge tone="error">Đã thu hồi</Badge>}
                      </span>
                      <div className={formStyles.muted}>{identityOf(student)}</div>
                    </>
                  ),
                },
                { key: 'progress', header: 'Bài đã xong', render: ({ student, progress }) => <LessonProgressBar progress={progress} label={`Tiến trình của ${student.fullName}`} showPercent /> },
                { key: 'score', header: 'Điểm ôn tập TB', align: 'right', render: ({ averageBestPercent }) => formatPercent(averageBestPercent) },
              ]}
            />
            <Pagination meta={meta} unit="học sinh" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
