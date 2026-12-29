import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../../components/alert.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { submitAttempt } from '../api/quiz-api.js';
import styles from './quiz-form.module.css';

function QuestionCard({ question, number, total, selected, disabled, onSelect }) {
  return (
    <fieldset className={styles.question} disabled={disabled}>
      <legend className={styles.legend}>
        <span className={styles.number}>
          Câu {number}/{total} - {question.points} điểm
        </span>
        <span className={styles.prompt}>{question.prompt}</span>
      </legend>
      <div className={styles.options}>
        {question.options.map((option) => (
          <label key={option.id} className={styles.option}>
            <input type="radio" name={question.id} value={option.id} checked={selected === option.id} onChange={() => onSelect(option.id)} />
            <span>{option.content}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function QuizForm({ quiz, onReload }) {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const mutation = useApiMutation((body) => submitAttempt(quiz.lessonId, body), {
    invalidate: ['attempts', 'lessons', 'lesson', 'course', 'courses', 'progress', 'dashboard'],
    toastError: false,
  });
  const { questions } = quiz;
  const answeredCount = questions.filter(({ id }) => answers[id]).length;
  const remaining = questions.length - answeredCount;
  const attemptId = mutation.data?.id;

  useEffect(() => {
    if (attemptId) navigate(`/student/attempts/${attemptId}`, { replace: true });
  }, [attemptId, navigate]);

  const submit = (event) => {
    event.preventDefault();
    if (remaining > 0 || mutation.isPending) return;
    mutation.mutate(questions.map(({ id }) => ({ questionId: id, optionId: answers[id] })));
  };

  return (
    <form onSubmit={submit} className={styles.form}>
      <UnsavedGuard isDirty={answeredCount > 0 && !mutation.isSuccess} />
      {questions.map((question, index) => (
        <QuestionCard
          key={question.id}
          question={question}
          number={index + 1}
          total={questions.length}
          selected={answers[question.id]}
          disabled={mutation.isPending}
          onSelect={(optionId) => setAnswers((current) => ({ ...current, [question.id]: optionId }))}
        />
      ))}
      <Alert tone="error">
        {mutation.error && (
          <>
            <p>{mutation.error.code === 'QUIZ_INCOMPLETE' ? 'Câu hỏi vừa được cập nhật. Em tải lại rồi trả lời lần nữa nhé.' : mutation.error.message}</p>
            {mutation.error.code === 'LESSON_NOT_VIEWED' && <ButtonLink to={`/student/lessons/${quiz.lessonId}`}>Xem bài học</ButtonLink>}
            {mutation.error.code === 'QUIZ_INCOMPLETE' && <Button onClick={onReload}>Tải lại câu hỏi</Button>}
          </>
        )}
      </Alert>
      <div className={styles.footer}>
        <p id="quiz-hint" aria-live="polite" className={styles.hint}>
          {remaining > 0 ? `Còn ${remaining} câu chưa trả lời` : 'Em đã trả lời hết các câu'}
        </p>
        <Button type="submit" variant="primary" size="large" disabled={remaining > 0} loading={mutation.isPending} aria-describedby="quiz-hint">
          Nộp bài
        </Button>
      </div>
    </form>
  );
}
