import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, StatusBadge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import formStyles from '../../../components/form.module.css';
import { Pagination } from '../../../components/pagination.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { identityOf, PROGRESS_LABELS, toOptions } from '../../../utils/labels.js';
import { AttemptsDialog } from '../../quiz/components/attempts-dialog.jsx';
import { AttemptScore } from '../../quiz/components/pending-badge.jsx';
import { SubmissionCell } from '../../submissions/components/submission-cell.jsx';
import { SubmissionsDialog } from '../../submissions/components/submissions-dialog.jsx';
import { listLessonStudents } from '../api/progress-api.js';

const STATES = {
  locked: { label: t('Chưa mở bài'), tone: 'neutral' },
  not_started: { label: t('Chưa vào học'), tone: 'warm' },
  in_progress: { label: t('Đang học'), tone: 'cool' },
  completed: { label: t('Đã xong'), tone: 'success' },
};

function stateOf({ isOpen, firstViewedAt, completedAt }) {
  if (completedAt) return 'completed';
  if (firstViewedAt) return 'in_progress';
  return isOpen ? 'not_started' : 'locked';
}

export function LessonStudents({ lesson }) {
  const [params, setParams] = useState({ page: 1, q: '', classId: '', state: '' });
  const [viewing, setViewing] = useState(null);
  const [viewingWork, setViewingWork] = useState(null);
  const setParam = (key, value) => setParams((current) => ({ ...current, page: 1, [key]: value }));
  const query = useListQuery(['students', 'lesson', lesson.id], params, (page, signal) => listLessonStudents(lesson.id, page, signal));
  const isFiltered = Boolean(params.q || params.classId || params.state);

  return (
    <Section title={t('Kết quả học sinh')} description={t('Từng học sinh đang học bài này tới đâu và làm ôn tập được bao nhiêu điểm, đã nộp sản phẩm chưa.')}>
      <FilterBar label={t('Lọc kết quả học sinh')}>
        <SearchField label={t('Tìm học sinh')} placeholder={t('Tên, email, tên tài khoản')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Lớp')} allLabel={t('Mọi lớp')} options={(lesson.classes ?? []).map(({ id, name }) => [id, name])} value={params.classId} onChange={(value) => setParam('classId', value)} />
        <FilterSelect label={t('Tiến trình')} allLabel={t('Mọi tiến trình')} options={toOptions(PROGRESS_LABELS)} value={params.state} onChange={(value) => setParam('state', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={isFiltered ? t('Không có học sinh phù hợp') : t('Khóa học chưa có học sinh')}>{isFiltered ? t('Thử đổi từ khóa hoặc bộ lọc.') : t('Học sinh hiện ở đây sau khi được cấp quyền vào khóa.')}</EmptyState>}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              isWide
              caption={t('Kết quả học sinh của bài')}
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ student }) => student.id}
              columns={[
                {
                  key: 'student',
                  header: t('Học sinh'),
                  render: ({ student }) => (
                    <>
                      <Link to={`/admin/courses/${lesson.courseId}/students/${student.id}`} className={formStyles.strong}>
                        {student.fullName}
                      </Link>
                      <div className={formStyles.muted}>{identityOf(student)}</div>
                    </>
                  ),
                },
                { key: 'class', header: t('Lớp'), render: ({ class: courseClass }) => courseClass?.name ?? <Badge tone="warm">{t('Chưa xếp lớp')}</Badge> },
                { key: 'state', header: t('Tiến trình'), nowrap: true, render: (row) => <StatusBadge map={STATES} value={stateOf(row)} /> },
                { key: 'completed', header: t('Hoàn thành'), render: ({ completedAt }) => formatDateTime(completedAt) },
                { key: 'best', header: t('Điểm cao nhất'), align: 'right', render: ({ best }) => <AttemptScore attempt={best} /> },
                {
                  key: 'attempts',
                  header: t('Lượt làm'),
                  nowrap: true,
                  render: ({ student, attemptCount }) =>
                    attemptCount > 0 ? (
                      <Button onClick={() => setViewing(student)} aria-label={t('Xem {attemptCount} lượt làm của {fullName}', { attemptCount, fullName: student.fullName })}>
                        {t('Xem {attemptCount} lượt', { attemptCount })}
                      </Button>
                    ) : (
                      '0'
                    ),
                },
                lesson.hasSubmission && {
                  key: 'submission',
                  header: t('Sản phẩm'),
                  render: ({ student, submission }) => <SubmissionCell submission={submission} label={t('Xem sản phẩm của {fullName}', { fullName: student.fullName })} onOpen={() => setViewingWork(student)} />,
                },
              ].filter(Boolean)}
            />
            <Pagination meta={meta} unit={t('học sinh')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {viewingWork && <SubmissionsDialog lesson={{ lessonId: lesson.id, title: lesson.title }} student={viewingWork} onClose={() => setViewingWork(null)} />}
      {viewing && <AttemptsDialog lesson={{ lessonId: lesson.id, title: lesson.title }} student={viewing} onClose={() => setViewing(null)} />}
    </Section>
  );
}
