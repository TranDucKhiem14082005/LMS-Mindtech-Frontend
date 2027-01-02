import { useState } from 'react';
import { PencilLine } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { useStudentSubmissions } from '../hooks/use-submissions.js';
import { ReviewForm } from './review-dialog.jsx';
import { SubmissionHistory } from './submission-history.jsx';

// Mọi lần nộp của một học sinh ở một bài; chỉ bài mới nhất đánh giá được.
export function SubmissionsDialog({ lesson, student, onClose }) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const query = useStudentSubmissions(lesson.lessonId, student.id);
  return (
    <Dialog title={t('Sản phẩm của {fullName}: {name}', { fullName: student.fullName, name: lesson.title })} onClose={onClose} busy={isBusy} wide>
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<EmptyState title={t('Chưa nộp sản phẩm')} />}>
        {(submissions) =>
          isReviewing ? (
            <ReviewForm submission={submissions[0]} onSaved={() => setIsReviewing(false)} onClose={() => setIsReviewing(false)} onBusyChange={setIsBusy} />
          ) : (
            <>
              <div>
                <Button icon={PencilLine} variant={submissions[0].status === 'pending' ? 'primary' : 'secondary'} onClick={() => setIsReviewing(true)}>
                  {submissions[0].status === 'pending' ? t('Đánh giá bài mới nhất') : t('Sửa đánh giá bài mới nhất')}
                </Button>
              </div>
              <SubmissionHistory submissions={submissions} />
            </>
          )
        }
      </QueryView>
    </Dialog>
  );
}
