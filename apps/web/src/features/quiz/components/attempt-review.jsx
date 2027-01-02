import { Fragment } from 'react';
import { ArrowRight, Check, Clock, Lightbulb, MessageSquareText, X } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { t } from '../../../i18n/i18n.js';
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
        {attempt.score}/{attempt.maxScore} <span>{t('điểm')}</span>
      </p>
      <p>
        {t('Đúng {correctCount}/{totalCount} câu', { correctCount: attempt.correctCount, totalCount: attempt.totalCount })}
      </p>
      {attempt.pendingCount > 0 && (
        <p className={styles.pending}>
          <Clock size={20} aria-hidden="true" />
          {t('Đây là điểm tạm tính. Còn {pendingCount} câu chờ giáo viên chấm.', { pendingCount: attempt.pendingCount })}
        </p>
      )}
      <p className={styles.time}>{t('Nộp lúc {submittedAt}', { submittedAt: formatDateTime(attempt.submittedAt) })}</p>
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
          <ArrowRight size={20} role="img" aria-label={t('ghép với')} />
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
    return <Row key={id} content={content} isCorrect={isCorrect} isWrong={isSelected && !isCorrect} mark={[isSelected && t('{who} chọn', { who }), isCorrect && t('Đáp án đúng')].filter(Boolean).join(' - ')} />;
  });
}

function TextRows({ answer, who }) {
  return (
    <>
      <Row content={answer.text} isCorrect={answer.isCorrect} isWrong={!answer.isCorrect} mark={t('{who} trả lời', { who })} />
      <Row content={answer.acceptedAnswers.join('; ')} isCorrect mark={answer.acceptedAnswers.length > 1 ? t('Các đáp án đúng') : t('Đáp án đúng')} />
    </>
  );
}

function PairRows({ answer, who }) {
  return answer.pairs.map(({ content, selected, correct }, index) => {
    const isCorrect = selected === correct;
    return <Row key={index} content={content} match={selected} isCorrect={isCorrect} isWrong={!isCorrect} mark={isCorrect ? t('{who} ghép đúng', { who }) : t('{who} ghép - Đáp án đúng: {correct}', { who, correct })} />;
  });
}

function BlankRows({ answer, who }) {
  return answer.blanks.map(({ selected, accepted, isCorrect }, index) => (
    <Row key={index} content={t('Ô {index}: {selected}', { index: index + 1, selected })} isCorrect={isCorrect} isWrong={!isCorrect} mark={isCorrect ? t('{who} điền đúng', { who }) : t('Đáp án đúng: {accepted}', { accepted: accepted.join(t(' hoặc ')) })} />
  ));
}

function OrderRows({ answer, who }) {
  return answer.ordering.map(({ selected, correct }, index) => {
    const isCorrect = selected === correct;
    return <Row key={index} content={`${index + 1}. ${selected}`} isCorrect={isCorrect} isWrong={!isCorrect} mark={isCorrect ? t('{who} xếp đúng', { who }) : t('Đúng ra là: {correct}', { correct })} />;
  });
}

const verdictOf = (isTrue) => (isTrue ? t('Đúng') : t('Sai'));

function StatementRows({ answer, who }) {
  return answer.statements.map(({ content, selected, correct }, index) => {
    const isCorrect = selected === correct;
    return <Row key={index} content={content} isCorrect={isCorrect} isWrong={!isCorrect} mark={t('{who} chọn {selected}{note}', { who, selected: verdictOf(selected), note: isCorrect ? '' : t(' - Đáp án đúng: {correct}', { correct: verdictOf(correct) }) })} />;
  });
}

function EssayRows({ answer, who }) {
  return (
    <li className={styles.essay}>
      <span className={styles.marks}>{t('{who} viết', { who })}</span>
      <p>{answer.text}</p>
    </li>
  );
}

const ROWS = { short_answer: TextRows, matching: PairRows, fill_blank: BlankRows, ordering: OrderRows, true_false_group: StatementRows, essay: EssayRows };

function Prompt({ type, prompt }) {
  if (type !== 'fill_blank') return prompt;
  return splitBlanks(prompt).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <span className={styles.blank}>{t('Ô {index}', { index })}</span>}
      {part}
    </Fragment>
  ));
}

function ResultBadge({ answer: { type, isCorrect, points, earnedPoints } }) {
  if (isCorrect === null) return <Badge icon={Clock}>{t('Chờ chấm')}</Badge>;
  if (type === 'essay') {
    return (
      <Badge tone={isCorrect ? 'success' : 'cool'} icon={isCorrect ? Check : undefined}>
        {t('{earnedPoints}/{points} điểm', { earnedPoints, points })}
      </Badge>
    );
  }
  return (
    <Badge tone={isCorrect ? 'success' : 'error'} icon={isCorrect ? Check : X}>
      {isCorrect ? t('Đúng, +{points} điểm', { points }) : t('Chưa đúng')}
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
                {t('Câu {position}.', { position: answer.position })} <Prompt {...answer} />
              </p>
              <ResultBadge answer={answer} />
            </div>
            {answer.hasImage && <QuestionImage src={answerImageUrl(attempt.id, answer.position)} number={answer.position} />}
            <ul className={styles.options}>
              <Rows answer={answer} who={who} />
            </ul>
            {answer.feedback && (
              <Note icon={MessageSquareText} title={t('Nhận xét của giáo viên')} className={styles.feedback}>
                {answer.feedback}
              </Note>
            )}
            {answer.explanation && (
              <Note icon={Lightbulb} title={t('Giải thích')}>
                {answer.explanation}
              </Note>
            )}
          </li>
        );
      })}
    </ol>
  );
}
