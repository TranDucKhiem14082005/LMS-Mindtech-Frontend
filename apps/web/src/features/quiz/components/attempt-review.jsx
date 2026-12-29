import { Check, X } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { cx } from '../../../utils/class-names.js';
import { formatDateTime } from '../../../utils/format.js';
import styles from './attempt-review.module.css';

export function AttemptSummary({ attempt }) {
  return (
    <div className={styles.summary}>
      <p className={styles.score}>
        {attempt.score}/{attempt.maxScore} <span>điểm</span>
      </p>
      <p>
        Đúng {attempt.correctCount}/{attempt.totalCount} câu
      </p>
      <p className={styles.time}>Nộp lúc {formatDateTime(attempt.submittedAt)}</p>
    </div>
  );
}

export function AnswerReview({ answers, selectedLabel }) {
  return (
    <ol className={styles.answers}>
      {answers.map((answer, index) => (
        <li key={index} className={styles.answer}>
          <div className={styles.head}>
            <p className={styles.prompt}>
              Câu {index + 1}. {answer.prompt}
            </p>
            <Badge tone={answer.isCorrect ? 'success' : 'error'} icon={answer.isCorrect ? Check : X}>
              {answer.isCorrect ? `Đúng, +${answer.points} điểm` : 'Chưa đúng'}
            </Badge>
          </div>
          <ul className={styles.options}>
            {answer.options.map((option) => {
              const isCorrect = option.id === answer.correctOptionId;
              const isSelected = option.id === answer.selectedOptionId;
              return (
                <li key={option.id} className={cx(styles.option, isCorrect && styles.correct, isSelected && !isCorrect && styles.wrong)}>
                  <span className={styles.icon}>
                    {isCorrect && <Check size={20} aria-hidden="true" />}
                    {isSelected && !isCorrect && <X size={20} aria-hidden="true" />}
                  </span>
                  <span className={styles.content}>{option.content}</span>
                  <span className={styles.marks}>{[isSelected && selectedLabel, isCorrect && 'Đáp án đúng'].filter(Boolean).join(' - ')}</span>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}
