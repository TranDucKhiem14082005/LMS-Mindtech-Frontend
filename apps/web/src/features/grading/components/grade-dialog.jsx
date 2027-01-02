import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { QuestionImage } from '../../questions/components/question-image.jsx';
import { answerImageUrl } from '../../quiz/api/quiz-api.js';
import { gradeEssay } from '../api/grading-api.js';
import styles from './grading.module.css';

const MAX_FEEDBACK = 2000;
const INVALIDATE = ['essays', 'dashboard', 'attempt', 'attempts', 'progress', 'students', 'lesson-stats', 'lesson-students', 'classes', 'class'];

function quickPoints(max) {
  return [
    [0, t('Chưa đạt')],
    [Math.round(max / 2), t('Đạt một nửa')],
    [max, t('Trọn điểm')],
  ].filter(([points], index, all) => all.findIndex(([other]) => other === points) === index);
}

export function GradeDialog({ essay, remaining = 0, onNext, onClose }) {
  const [points, setPoints] = useState(String(essay.earnedPoints ?? ''));
  const [feedback, setFeedback] = useState(essay.feedback);
  const mutation = useApiMutation(() => gradeEssay(essay, { points: Number(points), feedback: feedback.trim() }), {
    invalidate: INVALIDATE,
    toastError: false,
    successMessage: t('Đã chấm bài của {fullName}.', { fullName: essay.student.fullName }),
    onSuccess: (_saved, isNext) => (isNext ? onNext() : onClose()),
  });
  const errors = useFormErrors(mutation.error, ['points', 'feedback']);
  const submit = (isNext) => {
    const isValid = points.trim() !== '' && Number.isInteger(Number(points)) && Number(points) >= 0 && Number(points) <= essay.points;
    if (errors.check({ points: !isValid && t('Nhập số nguyên từ 0 đến {points}.', { points: essay.points }) })) mutation.mutate(isNext);
  };

  return (
    <Dialog title={t('Bài của {fullName}', { fullName: essay.student.fullName })} onClose={onClose} busy={mutation.isPending} wide>
      <p className={styles.meta}>
        {[essay.class?.name, essay.course.name, essay.lesson.title, t('Nộp {submittedAt}', { submittedAt: formatDateTime(essay.submittedAt) })].filter(Boolean).join(' - ')}
      </p>
      <Form onSubmit={() => submit(remaining > 0)} errors={errors.fields}>
        <div>
          <h3 className={styles.label}>{t('Câu hỏi')}</h3>
          <p className={styles.text}>{essay.prompt}</p>
          {essay.hasImage && <QuestionImage src={answerImageUrl(essay.attemptId, essay.position)} />}
        </div>
        <div>
          <h3 className={styles.label}>{t('Bài làm của học sinh')}</h3>
          <p className={styles.answer} tabIndex={0} role="region" aria-label={t('Bài làm của học sinh')}>
            {essay.text}
          </p>
        </div>
        {essay.explanation && (
          <details className={styles.guide}>
            <summary>
              <Lightbulb size={20} aria-hidden="true" />
              {t('Xem gợi ý đáp án')}
            </summary>
            <p className={styles.text}>{essay.explanation}</p>
          </details>
        )}
        <div className={styles.points}>
          <TextField
            label={t('Điểm (tối đa {points})', { points: essay.points })}
            type="number"
            min={0}
            max={essay.points}
            step={1}
            inputMode="numeric"
            required
            data-autofocus
            value={points}
            error={errors.fields.points}
            onChange={(event) => setPoints(event.target.value)}
          />
          <div className={styles.quick} role="group" aria-label={t('Chọn nhanh điểm')}>
            {quickPoints(essay.points).map(([value, text]) => (
              <Button key={value} aria-pressed={points === String(value)} className={styles.quickButton} onClick={() => setPoints(String(value))}>
                {text} ({value})
              </Button>
            ))}
          </div>
        </div>
        <TextareaField
          label={t('Nhận xét')}
          hint={t('Học sinh đọc được nhận xét này. Có thể để trống.')}
          rows={3}
          maxLength={MAX_FEEDBACK}
          value={feedback}
          error={errors.fields.feedback}
          onChange={(event) => setFeedback(event.target.value)}
        />
        <Alert tone="error">{errors.form}</Alert>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Đóng')}
          </Button>
          {remaining > 0 && (
            <Button disabled={mutation.isPending} onClick={() => submit(false)}>
              {t('Lưu')}
            </Button>
          )}
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {remaining > 0 ? t('Lưu và chấm bài tiếp') : t('Lưu điểm')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
