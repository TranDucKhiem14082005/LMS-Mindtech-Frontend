import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { formatDateTime } from '../../../utils/format.js';
import { QuestionImage } from '../../questions/components/question-image.jsx';
import { answerImageUrl } from '../../quiz/api/quiz-api.js';
import { gradeEssay } from '../api/grading-api.js';
import styles from './grading.module.css';

const MAX_FEEDBACK = 2000;
const INVALIDATE = ['essays', 'dashboard', 'attempt', 'attempts', 'progress', 'students', 'lesson-stats', 'lesson-students', 'classes', 'class'];

function quickPoints(max) {
  return [
    [0, 'Chưa đạt'],
    [Math.round(max / 2), 'Đạt một nửa'],
    [max, 'Trọn điểm'],
  ].filter(([points], index, all) => all.findIndex(([other]) => other === points) === index);
}

export function GradeDialog({ essay, remaining = 0, onNext, onClose }) {
  const [points, setPoints] = useState(String(essay.earnedPoints ?? ''));
  const [feedback, setFeedback] = useState(essay.feedback);
  const mutation = useApiMutation(() => gradeEssay(essay, { points: Number(points), feedback: feedback.trim() }), {
    invalidate: INVALIDATE,
    toastError: false,
    successMessage: `Đã chấm bài của ${essay.student.fullName}.`,
    onSuccess: (_saved, isNext) => (isNext ? onNext() : onClose()),
  });
  const errors = useFormErrors(mutation.error, ['points', 'feedback']);
  const submit = (isNext) => {
    const isValid = points.trim() !== '' && Number.isInteger(Number(points)) && Number(points) >= 0 && Number(points) <= essay.points;
    if (errors.check({ points: !isValid && `Nhập số nguyên từ 0 đến ${essay.points}.` })) mutation.mutate(isNext);
  };

  return (
    <Dialog title={`Bài của ${essay.student.fullName}`} onClose={onClose} busy={mutation.isPending} wide>
      <p className={styles.meta}>
        {[essay.class?.name, essay.course.name, essay.lesson.title, `Nộp ${formatDateTime(essay.submittedAt)}`].filter(Boolean).join(' - ')}
      </p>
      <Form onSubmit={() => submit(remaining > 0)} errors={errors.fields}>
        <div>
          <h3 className={styles.label}>Câu hỏi</h3>
          <p className={styles.text}>{essay.prompt}</p>
          {essay.hasImage && <QuestionImage src={answerImageUrl(essay.attemptId, essay.position)} />}
        </div>
        <div>
          <h3 className={styles.label}>Bài làm của học sinh</h3>
          <p className={styles.answer} tabIndex={0} role="region" aria-label="Bài làm của học sinh">
            {essay.text}
          </p>
        </div>
        {essay.explanation && (
          <details className={styles.guide}>
            <summary>
              <Lightbulb size={20} aria-hidden="true" />
              Xem gợi ý đáp án
            </summary>
            <p className={styles.text}>{essay.explanation}</p>
          </details>
        )}
        <div className={styles.points}>
          <TextField
            label={`Điểm (tối đa ${essay.points})`}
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
          <div className={styles.quick} role="group" aria-label="Chọn nhanh điểm">
            {quickPoints(essay.points).map(([value, text]) => (
              <Button key={value} aria-pressed={points === String(value)} className={styles.quickButton} onClick={() => setPoints(String(value))}>
                {text} ({value})
              </Button>
            ))}
          </div>
        </div>
        <TextareaField
          label="Nhận xét"
          hint="Học sinh đọc được nhận xét này. Có thể để trống."
          rows={3}
          maxLength={MAX_FEEDBACK}
          value={feedback}
          error={errors.fields.feedback}
          onChange={(event) => setFeedback(event.target.value)}
        />
        <Alert tone="error">{errors.form}</Alert>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Đóng
          </Button>
          {remaining > 0 && (
            <Button disabled={mutation.isPending} onClick={() => submit(false)}>
              Lưu
            </Button>
          )}
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {remaining > 0 ? 'Lưu và chấm bài tiếp' : 'Lưu điểm'}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
