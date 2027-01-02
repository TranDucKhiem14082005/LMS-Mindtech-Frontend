import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { useAttempt, useAttempts } from '../hooks/use-quiz.js';
import { AnswerReview, AttemptSummary } from './attempt-review.jsx';
import { AttemptScore } from './pending-badge.jsx';

function AttemptDetail({ id }) {
  const query = useAttempt(id);
  return (
    <QueryView query={query}>
      {(attempt) => (
        <>
          <AttemptSummary attempt={attempt} />
          <AnswerReview attempt={attempt} who={t('Học sinh')} />
        </>
      )}
    </QueryView>
  );
}

export function AttemptsDialog({ lesson, student, onClose }) {
  const [attemptId, setAttemptId] = useState(null);
  const query = useAttempts(lesson.lessonId, student.id);

  return (
    <Dialog title={`${student.fullName}: ${lesson.title}`} onClose={onClose} wide>
      {attemptId ? (
        <>
          <div>
            <Button variant="ghost" icon={ChevronLeft} onClick={() => setAttemptId(null)} autoFocus>
              {t('Các lượt làm')}
            </Button>
          </div>
          <AttemptDetail id={attemptId} />
        </>
      ) : (
        <QueryView query={query} isEmpty={(attempts) => attempts.length === 0} empty={<EmptyState title={t('Chưa có lượt làm bài')} />}>
          {(attempts) => (
            <DataTable
              caption={t('Các lượt làm ôn tập')}
              rows={attempts}
              rowKey={({ id }) => id}
              columns={[
                { key: 'submittedAt', header: t('Nộp lúc'), render: ({ submittedAt }) => formatDateTime(submittedAt) },
                { key: 'score', header: t('Điểm', { context: 'score' }), render: (attempt) => <AttemptScore attempt={attempt} /> },
                { key: 'correct', header: t('Số câu đúng'), render: ({ correctCount, totalCount }) => `${correctCount}/${totalCount}` },
                {
                  key: 'actions',
                  header: t('Thao tác'),
                  hideHeader: true,
                  align: 'right',
                  render: ({ id, submittedAt }) => (
                    <Button onClick={() => setAttemptId(id)} aria-label={t('Xem lượt nộp {submittedAt}', { submittedAt: formatDateTime(submittedAt) })}>
                      {t('Xem bài làm')}
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </QueryView>
      )}
    </Dialog>
  );
}
