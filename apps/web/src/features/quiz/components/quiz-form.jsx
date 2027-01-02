import { useEffect, useId, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../../components/alert.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { questionImageUrl } from '../../questions/api/questions-api.js';
import { QuestionImage } from '../../questions/components/question-image.jsx';
import { submitAttempt } from '../api/quiz-api.js';
import { isAnswered, toAnswer } from '../quiz-answers.js';
import { ANSWER_HINTS, QuestionInput } from './question-input.jsx';
import styles from './quiz-form.module.css';

function QuestionCard({ question, number, total, value, disabled, onChange }) {
  const hintId = useId();
  const hint = ANSWER_HINTS[question.type];
  return (
    <fieldset disabled={disabled} aria-describedby={hint ? hintId : undefined}>
      <legend className={styles.legend}>
        <span className={styles.number}>
          {t('Câu {number}/{total} - {points} điểm', { number, total, points: question.points })}
        </span>
        <span className={styles.prompt}>{question.type === 'fill_blank' ? t('Điền từ còn thiếu vào ô trống.') : question.prompt}</span>
      </legend>
      <div className={styles.body}>
        {question.hasImage && <QuestionImage src={questionImageUrl(question.id)} number={number} />}
        {hint && (
          <p id={hintId} className={styles.typeHint}>
            {hint}
          </p>
        )}
        <QuestionInput question={question} value={value} onChange={onChange} />
      </div>
    </fieldset>
  );
}

export function QuizForm({ quiz, onReload }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState({});
  const mutation = useApiMutation((body) => submitAttempt(quiz.lessonId, body), {
    invalidate: ['attempts', 'lessons', 'lesson', 'course', 'courses', 'progress', 'dashboard'],
    toastError: false,
    // Lượt sau là đề mới; không tải ngay vì trang đang chuyển sang kết quả.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quiz', quiz.lessonId], refetchType: 'none' }),
  });
  const { questions } = quiz;
  const answeredCount = questions.filter((question) => isAnswered(question, answers[question.id])).length;
  const remaining = questions.length - answeredCount;
  const attemptId = mutation.data?.id;

  useEffect(() => {
    if (attemptId) navigate(`/student/attempts/${attemptId}`, { replace: true });
  }, [attemptId, navigate]);

  const submit = (event) => {
    event.preventDefault();
    if (remaining > 0 || mutation.isPending) return;
    mutation.mutate(questions.map((question) => toAnswer(question, answers[question.id])));
  };

  return (
    <form onSubmit={submit} className={styles.form}>
      <UnsavedGuard isDirty={Object.keys(answers).length > 0 && !mutation.isSuccess} />
      {questions.map((question, index) => (
        <QuestionCard
          key={question.id}
          question={question}
          number={index + 1}
          total={questions.length}
          value={answers[question.id]}
          disabled={mutation.isPending}
          onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))}
        />
      ))}
      <Alert tone="error">
        {mutation.error && (
          <>
            <p>{mutation.error.code === 'QUIZ_INCOMPLETE' ? t('Câu hỏi vừa được cập nhật. Em tải lại rồi trả lời lần nữa nhé.') : mutation.error.message}</p>
            {mutation.error.code === 'LESSON_NOT_VIEWED' && <ButtonLink to={`/student/lessons/${quiz.lessonId}`}>{t('Xem bài học')}</ButtonLink>}
            {mutation.error.code === 'QUIZ_INCOMPLETE' && <Button onClick={onReload}>{t('Tải lại câu hỏi')}</Button>}
          </>
        )}
      </Alert>
      <div className={styles.footer}>
        <p id="quiz-hint" aria-live="polite" className={styles.hint}>
          {remaining > 0 ? t('Còn {remaining} câu chưa trả lời', { remaining }) : t('Em đã trả lời hết các câu')}
        </p>
        <Button type="submit" variant="primary" size="large" disabled={remaining > 0} loading={mutation.isPending} aria-describedby="quiz-hint">
          {t('Nộp bài')}
        </Button>
      </div>
    </form>
  );
}
