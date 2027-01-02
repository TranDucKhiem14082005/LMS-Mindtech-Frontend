import { useState } from 'react';
import { CircleCheck, RotateCcw } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextareaField } from '../../../components/fields.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { reviewSubmission } from '../api/submissions-api.js';
import { SUBMISSION_STATUS } from '../submission-rules.js';
import { SubmissionAnswers } from './submission-answers.jsx';
import styles from './submissions.module.css';

const REVIEWED = ['submissions', 'dashboard', 'progress', 'students'];

export function ReviewForm({ submission, remaining = 0, onSaved, onClose, onBusyChange }) {
  const [comment, setComment] = useState(submission.comment);
  const mutation = useApiMutation(
    async (status) => {
      onBusyChange(true);
      try {
        return await reviewSubmission(submission.id, { status, comment: comment.trim() });
      } finally {
        onBusyChange(false);
      }
    },
    {
      invalidate: REVIEWED,
      toastError: false,
      successMessage: ({ status }) => `${submission.student.fullName}: ${SUBMISSION_STATUS[status].label}.`,
      onSuccess: onSaved,
    },
  );
  const choice = (status) => ({
    loading: mutation.isPending && mutation.variables === status,
    disabled: mutation.isPending,
    onClick: () => mutation.mutate(status),
  });
  return (
    <>
      {/* Nhận focus đầu tiên để hộp thoại mở ra ở đầu bài, không cuộn xuống ô nhận xét. */}
      <p className={styles.detail} tabIndex={-1} data-autofocus>
        {[submission.class?.name, submission.course.name, submission.lesson.title, t('Nộp {submittedAt}', { submittedAt: formatDateTime(submission.submittedAt) })].filter(Boolean).join(' - ')}
      </p>
      <SubmissionAnswers answers={submission.answers} />
      <TextareaField
        label={t('Nhận xét')}
        hint={t('Học sinh đọc được nhận xét này. Nếu cần làm lại, ghi rõ em cần sửa gì.')}
        rows={3}
        maxLength={2000}
        disabled={mutation.isPending}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <Alert tone="error">{mutation.error?.message}</Alert>
      {remaining > 0 && <p className={styles.detail}>{t('Còn {remaining} bài sau bài này. Đánh giá xong sẽ tự chuyển sang bài tiếp.', { remaining })}</p>}
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          {t('Đóng')}
        </Button>
        <Button icon={RotateCcw} {...choice('redo')}>
          {t('Cần làm lại')}
        </Button>
        <Button variant="primary" icon={CircleCheck} {...choice('passed')}>
          {t('Đạt')}
        </Button>
      </DialogActions>
    </>
  );
}

export function ReviewDialog({ submission, remaining, onNext, onClose }) {
  const [isBusy, setIsBusy] = useState(false);
  return (
    <Dialog title={t('Sản phẩm của {fullName}', { fullName: submission.student.fullName })} onClose={onClose} busy={isBusy} wide>
      <ReviewForm submission={submission} remaining={remaining} onSaved={remaining > 0 ? onNext : onClose} onClose={onClose} onBusyChange={setIsBusy} />
    </Dialog>
  );
}
