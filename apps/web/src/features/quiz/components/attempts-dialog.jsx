import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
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
          <AnswerReview attempt={attempt} who="Học sinh" />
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
              Các lượt làm
            </Button>
          </div>
          <AttemptDetail id={attemptId} />
        </>
      ) : (
        <QueryView query={query} isEmpty={(attempts) => attempts.length === 0} empty={<EmptyState title="Chưa có lượt làm bài" />}>
          {(attempts) => (
            <DataTable
              caption="Các lượt làm ôn tập"
              rows={attempts}
              rowKey={({ id }) => id}
              columns={[
                { key: 'submittedAt', header: 'Nộp lúc', render: ({ submittedAt }) => formatDateTime(submittedAt) },
                { key: 'score', header: 'Điểm', render: (attempt) => <AttemptScore attempt={attempt} /> },
                { key: 'correct', header: 'Số câu đúng', render: ({ correctCount, totalCount }) => `${correctCount}/${totalCount}` },
                {
                  key: 'actions',
                  header: 'Thao tác',
                  hideHeader: true,
                  align: 'right',
                  render: ({ id, submittedAt }) => (
                    <Button onClick={() => setAttemptId(id)} aria-label={`Xem lượt nộp ${formatDateTime(submittedAt)}`}>
                      Xem bài làm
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
