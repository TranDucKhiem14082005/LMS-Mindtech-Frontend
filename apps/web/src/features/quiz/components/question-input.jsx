import { useId } from 'react';
import fieldStyles from '../../../components/fields.module.css';
import { cx } from '../../../utils/class-names.js';
import { MAX_ANSWER_LENGTH } from '../quiz-answers.js';
import styles from './quiz-form.module.css';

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
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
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

const INPUTS = { single_choice: ChoiceInput, true_false: ChoiceInput, multiple_choice: MultipleInput, short_answer: ShortInput, matching: MatchingInput };
export const ANSWER_HINTS = {
  multiple_choice: 'Chọn tất cả đáp án đúng.',
  short_answer: 'Viết câu trả lời ngắn, có dấu tiếng Việt.',
  matching: 'Chọn phần phù hợp cho từng dòng. Mỗi phần chỉ dùng một lần. Muốn đổi thì bỏ chọn ở dòng cũ trước.',
};

export function QuestionInput({ question, value, onChange }) {
  const Input = INPUTS[question.type];
  return <Input question={question} value={value} onChange={onChange} />;
}
