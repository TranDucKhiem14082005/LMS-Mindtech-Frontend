import { Fragment } from 'react';
import { ArrowRight, Check, Clock, Lightbulb, MessageSquareText, X } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { splitBlanks } from '../../../utils/blanks.js';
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
      {attempt.pendingCount > 0 && (
        <p className={styles.pending}>
          <Clock size={20} aria-hidden="true" />
          Đây là điểm tạm tính. Còn {attempt.pendingCount} câu chờ giáo viên chấm.
        </p>
      )}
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

function BlankRows({ answer, who }) {
  return answer.blanks.map(({ selected, accepted, isCorrect }, index) => (
    <Row key={index} content={`Ô ${index + 1}: ${selected}`} isCorrect={isCorrect} isWrong={!isCorrect} mark={isCorrect ? `${who} điền đúng` : `Đáp án đúng: ${accepted.join(' hoặc ')}`} />
  ));
}

function OrderRows({ answer, who }) {
  return answer.ordering.map(({ selected, correct }, index) => {
    const isCorrect = selected === correct;
    return <Row key={index} content={`${index + 1}. ${selected}`} isCorrect={isCorrect} isWrong={!isCorrect} mark={isCorrect ? `${who} xếp đúng` : `Đúng ra là: ${correct}`} />;
  });
}

const verdictOf = (isTrue) => (isTrue ? 'Đúng' : 'Sai');

function StatementRows({ answer, who }) {
  return answer.statements.map(({ content, selected, correct }, index) => {
    const isCorrect = selected === correct;
    return <Row key={index} content={content} isCorrect={isCorrect} isWrong={!isCorrect} mark={`${who} chọn ${verdictOf(selected)}${isCorrect ? '' : ` - Đáp án đúng: ${verdictOf(correct)}`}`} />;
  });
}

function EssayRows({ answer, who }) {
  return (
    <li className={styles.essay}>
      <span className={styles.marks}>{who} viết</span>
      <p>{answer.text}</p>
    </li>
  );
}

const ROWS = { short_answer: TextRows, matching: PairRows, fill_blank: BlankRows, ordering: OrderRows, true_false_group: StatementRows, essay: EssayRows };

function Prompt({ type, prompt }) {
  if (type !== 'fill_blank') return prompt;
  return splitBlanks(prompt).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <span className={styles.blank}>Ô {index}</span>}
      {part}
    </Fragment>
  ));
}

function ResultBadge({ answer: { type, isCorrect, points, earnedPoints } }) {
  if (isCorrect === null) return <Badge icon={Clock}>Chờ chấm</Badge>;
  if (type === 'essay') {
    return (
      <Badge tone={isCorrect ? 'success' : 'cool'} icon={isCorrect ? Check : undefined}>
        {earnedPoints}/{points} điểm
      </Badge>
    );
  }
  return (
    <Badge tone={isCorrect ? 'success' : 'error'} icon={isCorrect ? Check : X}>
      {isCorrect ? `Đúng, +${points} điểm` : 'Chưa đúng'}
    </Badge>
  );
}

function Note({ icon: Icon, title, className, children }) {
  return (
    <div className={cx(styles.explanation, className)}>
      <Icon size={24} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function AnswerReview({ attempt, who }) {
  return (
    <ol className={styles.answers}>
      {attempt.answers.map((answer) => {
        const Rows = ROWS[answer.type] ?? ChoiceRows;
        return (
          <li key={answer.position} className={styles.review}>
            <div className={styles.head}>
              <p className={styles.prompt}>
                Câu {answer.position}. <Prompt {...answer} />
              </p>
              <ResultBadge answer={answer} />
            </div>
            {answer.hasImage && <QuestionImage src={answerImageUrl(attempt.id, answer.position)} number={answer.position} />}
            <ul className={styles.options}>
              <Rows answer={answer} who={who} />
            </ul>
            {answer.feedback && (
              <Note icon={MessageSquareText} title="Nhận xét của giáo viên" className={styles.feedback}>
                {answer.feedback}
              </Note>
            )}
            {answer.explanation && (
              <Note icon={Lightbulb} title="Giải thích">
                {answer.explanation}
              </Note>
            )}
          </li>
        );
      })}
    </ol>
  );
}
