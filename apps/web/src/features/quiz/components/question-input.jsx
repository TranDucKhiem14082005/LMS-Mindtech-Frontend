import { Fragment, useId } from 'react';
import fieldStyles from '../../../components/fields.module.css';
import { splitBlanks } from '../../../utils/blanks.js';
import { cx } from '../../../utils/class-names.js';
import { MAX_ANSWER_LENGTH, MAX_ESSAY_LENGTH } from '../quiz-answers.js';
import { OrderingInput } from './ordering-input.jsx';
import styles from './quiz-form.module.css';

const ignoreEnter = (event) => event.key === 'Enter' && event.preventDefault();

function ChoiceInput({ question, value, onChange }) {
  return (
    <div className={styles.options}>
      {question.options.map((option) => (
        <label key={option.id} className={styles.option}>
          <input type="radio" name={question.id} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} />
          <span>{option.content}</span>
        </label>
      ))}
    </div>
  );
}

function MultipleInput({ question, value = [], onChange }) {
  const toggle = (id, isChecked) => onChange(isChecked ? [...value, id] : value.filter((item) => item !== id));
  return (
    <div className={styles.options}>
      {question.options.map((option) => (
        <label key={option.id} className={styles.option}>
          <input type="checkbox" name={question.id} value={option.id} checked={value.includes(option.id)} onChange={(event) => toggle(option.id, event.target.checked)} />
          <span>{option.content}</span>
        </label>
      ))}
    </div>
  );
}

function ShortInput({ value = '', onChange }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>Câu trả lời của em</label>
      <input
        id={id}
        className={fieldStyles.control}
        value={value}
        maxLength={MAX_ANSWER_LENGTH}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={ignoreEnter}
      />
    </div>
  );
}

function MatchingInput({ question, value = {}, onChange }) {
  const baseId = useId();
  const isUsedElsewhere = (matchId, optionId) => Object.entries(value).some(([owner, chosen]) => chosen === matchId && owner !== optionId);
  return (
    <ul className={styles.options}>
      {question.options.map(({ id, content }) => (
        <li key={id} className={cx(styles.match, value[id] && styles.matched)}>
          <label htmlFor={baseId + id}>{content}</label>
          <select id={baseId + id} className={cx(fieldStyles.control, fieldStyles.select)} value={value[id] ?? ''} onChange={(event) => onChange({ ...value, [id]: event.target.value })}>
            <option value="">Chọn phần phù hợp</option>
            {question.matches.map((match) => (
              <option key={match.id} value={match.id} disabled={isUsedElsewhere(match.id, id)}>
                {match.content}
              </option>
            ))}
          </select>
        </li>
      ))}
    </ul>
  );
}

function BlankInput({ question, value = {}, onChange }) {
  return (
    <p className={styles.sentence}>
      {splitBlanks(question.prompt).map((part, index) => {
        const id = question.options[index - 1]?.id;
        const text = value[id] ?? '';
        return (
          <Fragment key={index}>
            {id && (
              <input
                className={cx(fieldStyles.control, styles.blank, text.trim() && styles.matched)}
                style={{ width: `calc(${Math.max(text.length, 7)}ch + 40px)` }}
                aria-label={`Ô trống ${index}`}
                value={text}
                maxLength={MAX_ANSWER_LENGTH}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                onChange={(event) => onChange({ ...value, [id]: event.target.value })}
                onKeyDown={ignoreEnter}
              />
            )}
            {part}
          </Fragment>
        );
      })}
    </p>
  );
}

function StatementsInput({ question, value = {}, onChange }) {
  const baseId = useId();
  return (
    <div className={styles.options}>
      {question.options.map(({ id, content }) => (
        <div key={id} role="radiogroup" aria-labelledby={baseId + id} className={cx(styles.statement, value[id] !== undefined && styles.matched)}>
          <span id={baseId + id} className={styles.statementText}>
            {content}
          </span>
          <div className={styles.verdicts}>
            {[true, false].map((isTrue) => (
              <label key={String(isTrue)} className={styles.option}>
                <input type="radio" name={baseId + id} checked={value[id] === isTrue} onChange={() => onChange({ ...value, [id]: isTrue })} />
                <span>{isTrue ? 'Đúng' : 'Sai'}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function EssayInput({ value = '', onChange }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>Bài viết của em</label>
      <textarea
        id={id}
        className={cx(fieldStyles.control, fieldStyles.textarea, styles.essay)}
        value={value}
        maxLength={MAX_ESSAY_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={`${id}-count`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-count`} className={styles.count}>
        {value.length}/{MAX_ESSAY_LENGTH} ký tự
      </p>
    </div>
  );
}

const INPUTS = {
  single_choice: ChoiceInput,
  true_false: ChoiceInput,
  multiple_choice: MultipleInput,
  short_answer: ShortInput,
  matching: MatchingInput,
  fill_blank: BlankInput,
  ordering: OrderingInput,
  true_false_group: StatementsInput,
  essay: EssayInput,
};
export const ANSWER_HINTS = {
  multiple_choice: 'Chọn tất cả đáp án đúng.',
  short_answer: 'Viết câu trả lời ngắn, có dấu tiếng Việt.',
  matching: 'Chọn phần phù hợp cho từng dòng. Mỗi phần chỉ dùng một lần. Muốn đổi thì bỏ chọn ở dòng cũ trước.',
  fill_blank: 'Viết có dấu tiếng Việt.',
  ordering: 'Kéo hoặc bấm mũi tên để xếp lại. Thứ tự lúc đầu chưa đúng nên em cần đổi chỗ.',
  true_false_group: 'Chọn Đúng hoặc Sai cho từng ý.',
  essay: 'Viết theo ý của em. Giáo viên sẽ đọc và chấm sau.',
};

export function QuestionInput({ question, value, onChange }) {
  const Input = INPUTS[question.type];
  return <Input question={question} value={value} onChange={onChange} />;
}
