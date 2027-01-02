import { useState } from 'react';
import { PencilLine } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useStudentSubmissions } from '../hooks/use-submissions.js';
import { ReviewForm } from './review-dialog.jsx';
import { SubmissionHistory } from './submission-history.jsx';

// Mọi lần nộp của một học sinh ở một bài; chỉ bài mới nhất đánh giá được.
export function SubmissionsDialog({ lesson, student, onClose }) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const query = useStudentSubmissions(lesson.lessonId, student.id);
  return (
    <Dialog title={`Sản phẩm của ${student.fullName}: ${lesson.title}`} onClose={onClose} busy={isBusy} wide>
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<EmptyState title="Chưa nộp sản phẩm" />}>
        {(submissions) =>
          isReviewing ? (
            <ReviewForm submission={submissions[0]} onSaved={() => setIsReviewing(false)} onClose={() => setIsReviewing(false)} onBusyChange={setIsBusy} />
          ) : (
            <>
              <div>
                <Button icon={PencilLine} variant={submissions[0].status === 'pending' ? 'primary' : 'secondary'} onClick={() => setIsReviewing(true)}>
                  {submissions[0].status === 'pending' ? 'Đánh giá bài mới nhất' : 'Sửa đánh giá bài mới nhất'}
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
