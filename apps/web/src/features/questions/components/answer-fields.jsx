import { useEffect, useId } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { FieldError, TextField } from '../../../components/fields.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { newOption } from '../option-drafts.js';
import { OPTION_LIMITS, splitAnswers } from '../question-rules.js';
import styles from './answer-fields.module.css';

const TEXTS = {
  single_choice: { legend: t('Các lựa chọn'), hint: t('Bấm vào nút tròn để chọn đáp án đúng.'), item: t('Lựa chọn'), add: t('Thêm lựa chọn') },
  true_false: { legend: t('Đáp án đúng'), hint: t('Bấm vào nút tròn để chọn.'), item: t('Lựa chọn') },
  multiple_choice: { legend: t('Các lựa chọn'), hint: t('Đánh dấu mọi đáp án đúng, ít nhất hai. Học sinh phải chọn đúng hết mới có điểm.'), item: t('Lựa chọn'), add: t('Thêm lựa chọn') },
  short_answer: { legend: t('Các đáp án được chấp nhận'), hint: t('Không phân biệt chữ hoa, chữ thường; có phân biệt dấu tiếng Việt.'), item: t('Đáp án'), add: t('Thêm đáp án') },
  matching: { legend: t('Các cặp ghép đúng'), hint: t('Học sinh thấy vế phải đã xáo trộn và phải ghép đúng hết mới có điểm.'), item: t('Cặp'), add: t('Thêm cặp') },
  fill_blank: { legend: t('Đáp án của từng ô trống'), hint: t('Một ô có nhiều đáp án đúng thì cách nhau bằng dấu |, ví dụ: 4 | bốn. Phải đúng mọi ô mới có điểm.'), item: t('Ô trống') },
  ordering: { legend: t('Các mục theo thứ tự đúng'), hint: t('Nhập từ đầu đến cuối. Học sinh thấy các mục đã xáo trộn và phải xếp đúng hết mới có điểm.'), item: t('Mục'), add: t('Thêm mục') },
  true_false_group: { legend: t('Các ý'), hint: t('Chọn Đúng hoặc Sai cho từng ý. Học sinh phải trả lời đúng mọi ý mới có điểm.'), item: t('Ý'), add: t('Thêm ý') },
};
const VERDICTS = [
  { value: true, label: t('Đúng'), icon: Check },
  { value: false, label: t('Sai'), icon: X },
];

function VerdictPicker({ option, name, label, invalid, onChange }) {
  return (
    <div className={styles.verdict} role="radiogroup" aria-label={t('{label} đúng hay sai', { label })}>
      {VERDICTS.map(({ value, label: text, icon: Icon }) => (
        <label key={text} className={value ? styles.true : styles.false}>
          <input type="radio" name={`${name}-${option.id}`} checked={option.isCorrect === value} onChange={() => onChange({ isCorrect: value })} aria-label={`${label}: ${text}`} aria-invalid={invalid} />
          <Icon size={18} aria-hidden="true" />
          {text}
        </label>
      ))}
    </div>
  );
}

export function AnswerFields({ type, options, onChange, error }) {
  const id = useId();
  const errorId = `${id}-error`;
  useEffect(() => {
    if (error) document.getElementById(errorId)?.scrollIntoView?.({ block: 'nearest' });
  }, [error, errorId]);

  if (type === 'essay') {
    return <Alert>{t('Câu này không có đáp án sẵn. Giáo viên của lớp hoặc Admin đọc bài và cho điểm ở trang "Chấm bài".')}</Alert>;
  }

  const { legend, hint, item, add } = TEXTS[type];
  const { min, max } = OPTION_LIMITS[type] ?? {};
  const isMultiple = type === 'multiple_choice';
  const change = (optionId, part) => onChange(options.map((option) => (option.id === optionId ? { ...option, ...part } : option)));
  const move = (from, to) => onChange(arrayMove(options, from, to));
  const markCorrect = (optionId, isChecked) => {
    if (isMultiple) change(optionId, { isCorrect: isChecked });
    else onChange(options.map((option) => ({ ...option, isCorrect: option.id === optionId })));
  };
  const invalidIf = (condition) => (error && condition ? true : undefined);

  const renderCorrect = (option, index) => (
    <input
      type={isMultiple ? 'checkbox' : 'radio'}
      name={id}
      checked={Boolean(option.isCorrect)}
      onChange={(event) => markCorrect(option.id, event.target.checked)}
      aria-label={t('Lựa chọn {index} là đáp án đúng', { index: index + 1 })}
    />
  );
  const renderText = (option, label, key = 'content') => (
    <TextField
      className={styles.content}
      label={label}
      maxLength={500}
      value={option[key]}
      autoFocus={key === 'content' && option.isNew}
      aria-invalid={invalidIf(!option[key].trim())}
      onChange={(event) => change(option.id, { [key]: event.target.value })}
    />
  );
  const renderRow = (option, index, handle) => {
    const label = `${item} ${index + 1}`;
    return (
      <>
        {handle}
        {type.endsWith('_choice') && <label className={styles.mark}>{renderCorrect(option, index)}</label>}
        {type === 'matching' ? (
          <div className={styles.sides}>
            {renderText(option, t('Vế trái {index}', { index: index + 1 }))}
            {renderText(option, t('Vế phải {index}', { index: index + 1 }), 'matchContent')}
          </div>
        ) : (
          renderText(option, label)
        )}
        <div className={styles.tools}>
          {type === 'true_false_group' && <VerdictPicker option={option} name={id} label={label} invalid={invalidIf(option.isCorrect === null)} onChange={(part) => change(option.id, part)} />}
          {type === 'ordering' && <ReorderButtons id={option.id} name={label} index={index} count={options.length} onMove={(from, step) => move(from, from + step)} />}
          <IconButton icon={Trash2} label={t('Bỏ {label}', { label: label.toLowerCase() })} disabled={options.length <= min} onClick={() => onChange(options.filter((other) => other.id !== option.id))} />
        </div>
      </>
    );
  };

  return (
    <fieldset className={styles.fields} aria-describedby={cx(`${id}-hint`, error && errorId)}>
      <legend className={styles.legend}>{legend}</legend>
      <p id={`${id}-hint`} className={styles.hint}>
        {hint}
      </p>
      {type === 'true_false' && (
        <div className={styles.options}>
          {options.map((option, index) => (
            <label key={option.id} className={styles.fixed}>
              {renderCorrect(option, index)}
              <span>{option.content}</span>
            </label>
          ))}
        </div>
      )}
      {type === 'fill_blank' &&
        (options.length > 0 ? (
          <ol className={styles.blanks}>
            {options.map((option, index) => {
              const answers = splitAnswers(option.content);
              return (
                <li key={option.id}>
                  {renderText(option, `${item} ${index + 1}`)}
                  {answers.length > 1 && <p className={styles.hint}>{t('Chấp nhận:')} {answers.join(t(' hoặc '))}</p>}
                </li>
              );
            })}
          </ol>
        ) : (
          <p className={styles.empty}>{t('Chưa có ô trống. Đặt con trỏ vào câu hỏi rồi bấm "Chèn ô trống".')}</p>
        ))}
      {min && type !== 'true_false' && (
        <SortableList items={options} nameOf={(_option, index) => `${item} ${index + 1}`} onMove={move} className={styles.options} rowClassName={cx(styles.option, styles[type])}>
          {renderRow}
        </SortableList>
      )}
      <FieldError id={errorId}>{error}</FieldError>
      {add && options.length < max && (
        <Button variant="ghost" icon={Plus} onClick={() => onChange([...options, newOption({ isNew: true })])}>
          {add}
        </Button>
      )}
      {add && options.length >= max && <p className={styles.hint}>{t('Đã đủ {max} dòng, mức tối đa của dạng này.', { max })}</p>}
    </fieldset>
  );
}
