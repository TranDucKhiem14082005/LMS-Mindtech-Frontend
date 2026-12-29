import { ArrowRight, Check, Lightbulb, X } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { cx } from '../../../utils/class-names.js';
import { formatDateTime } from '../../../utils/format.js';
import { QuestionImage } from '../../questions/components/question-image.jsx';
import { answerImageUrl } from '../api/quiz-api.js';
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

function Row({ isCorrect, isWrong, content, match, mark }) {
  return (
    <li className={cx(styles.option, isCorrect && styles.correct, isWrong && styles.wrong)}>
      <span className={styles.icon}>
        {isCorrect && <Check size={20} aria-hidden="true" />}
        {isWrong && <X size={20} aria-hidden="true" />}
      </span>
      <span className={styles.content}>{content}</span>
      {match && (
        <span className={styles.match}>
          <ArrowRight size={20} role="img" aria-label="ghép với" />
          {match}
        </span>
      )}
      <span className={styles.marks}>{mark}</span>
    </li>
  );
}

function ChoiceRows({ answer, who }) {
  return answer.options.map(({ id, content }) => {
    const isCorrect = answer.correctOptionIds.includes(id);
    const isSelected = answer.selectedOptionIds.includes(id);
    return <Row key={id} content={content} isCorrect={isCorrect} isWrong={isSelected && !isCorrect} mark={[isSelected && `${who} chọn`, isCorrect && 'Đáp án đúng'].filter(Boolean).join(' - ')} />;
  });
}

function TextRows({ answer, who }) {
  return (
    <>
      <Row content={answer.text} isCorrect={answer.isCorrect} isWrong={!answer.isCorrect} mark={`${who} trả lời`} />
      <Row content={answer.acceptedAnswers.join('; ')} isCorrect mark={answer.acceptedAnswers.length > 1 ? 'Các đáp án đúng' : 'Đáp án đúng'} />
    </>
  );
}

function PairRows({ answer, who }) {
  return answer.pairs.map(({ content, selected, correct }, index) => {
    const isCorrect = selected === correct;
    return <Row key={index} content={content} match={selected} isCorrect={isCorrect} isWrong={!isCorrect} mark={isCorrect ? `${who} ghép đúng` : `${who} ghép - Đáp án đúng: ${correct}`} />;
  });
}

const ROWS = { short_answer: TextRows, matching: PairRows };

export function AnswerReview({ attempt, who }) {
  return (
    <ol className={styles.answers}>
      {attempt.answers.map((answer) => {
        const Rows = ROWS[answer.type] ?? ChoiceRows;
        return (
          <li key={answer.position} className={styles.review}>
            <div className={styles.head}>
              <p className={styles.prompt}>
                Câu {answer.position}. {answer.prompt}
              </p>
              <Badge tone={answer.isCorrect ? 'success' : 'error'} icon={answer.isCorrect ? Check : X}>
                {answer.isCorrect ? `Đúng, +${answer.points} điểm` : 'Chưa đúng'}
              </Badge>
            </div>
            {answer.hasImage && <QuestionImage src={answerImageUrl(attempt.id, answer.position)} number={answer.position} />}
            <ul className={styles.options}>
              <Rows answer={answer} who={who} />
            </ul>
            {answer.explanation && (
              <div className={styles.explanation}>
                <Lightbulb size={24} aria-hidden="true" />
                <div>
                  <strong>Giải thích</strong>
                  <p>{answer.explanation}</p>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
