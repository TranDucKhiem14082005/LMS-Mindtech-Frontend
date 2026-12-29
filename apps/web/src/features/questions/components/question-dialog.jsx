import { useId, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Image, Plus, Trash2 } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { CheckboxField, FieldError, SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { SortableList } from '../../../components/sortable-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { cx } from '../../../utils/class-names.js';
import { QUESTION_TYPES, toOptions } from '../../../utils/labels.js';
import { createQuestion, updateQuestion } from '../api/questions-api.js';
import { MAX_EXPLANATION, OPTION_LIMITS, questionProblems, toOptionBody, TRUE_FALSE } from '../question-rules.js';
import styles from './question-dialog.module.css';

let lastOptionId = 0;
const newOption = ({ content = '', matchContent, isCorrect = false } = {}) => ({ id: `option-${++lastOptionId}`, content, matchContent: matchContent ?? '', isCorrect });
const emptyOptions = (type) => (type === 'true_false' ? TRUE_FALSE.map((content) => newOption({ content })) : Array.from({ length: OPTION_LIMITS[type].min }, () => newOption()));

const TEXTS = {
  single_choice: { legend: 'Các lựa chọn. Bấm vào nút tròn để chọn đáp án đúng.', item: 'Lựa chọn', add: 'Thêm lựa chọn' },
  true_false: { legend: 'Các lựa chọn. Bấm vào nút tròn để chọn đáp án đúng.', item: 'Lựa chọn' },
  multiple_choice: { legend: 'Các lựa chọn. Đánh dấu mọi đáp án đúng, ít nhất hai. Học sinh phải chọn đúng hết mới có điểm.', item: 'Lựa chọn', add: 'Thêm lựa chọn' },
  short_answer: { legend: 'Các đáp án được chấp nhận. Không phân biệt chữ hoa, chữ thường; có phân biệt dấu tiếng Việt.', item: 'Đáp án', add: 'Thêm đáp án' },
  matching: { legend: 'Các cặp ghép đúng. Học sinh thấy vế phải đã xáo trộn và phải ghép đúng hết mới có điểm.', item: 'Cặp', add: 'Thêm cặp' },
};

function toValues(question) {
  if (!question) return { type: 'single_choice', prompt: '', points: '1', explanation: '', isActive: true };
  const { type, prompt, points, explanation, isActive } = question;
  return { type, prompt, points: String(points), explanation: explanation ?? '', isActive };
}

export function QuestionDialog({ lessonId, question, onAddImage, onClose }) {
  const groupName = useId();
  const { values, setValue, bind, bindCheckbox } = useForm(toValues(question));
  const [options, setOptions] = useState(() => (question ? question.options.map(newOption) : emptyOptions('single_choice')));
  const { type } = values;
  const { min, max } = OPTION_LIMITS[type];
  const texts = TEXTS[type];

  const mutation = useApiMutation(({ body }) => (question ? updateQuestion(question.id, body) : createQuestion(lessonId, body)), {
    invalidate: ['questions', 'lessons', 'lesson', 'lesson-stats'],
    toastError: false,
    successMessage: 'Đã lưu câu hỏi.',
    onSuccess: (saved, { withImage }) => (withImage ? onAddImage(saved) : onClose()),
  });
  const errors = useFormErrors(mutation.error, ['type', 'prompt', 'points', 'options', 'explanation']);

  const changeType = (next) => {
    setValue('type', next);
    setOptions(emptyOptions(next));
  };
  const change = (id, part) => setOptions(options.map((option) => (option.id === id ? { ...option, ...part } : option)));
  const markCorrect = (id, isChecked) => {
    if (type === 'multiple_choice') change(id, { isCorrect: isChecked });
    else setOptions(options.map((option) => ({ ...option, isCorrect: option.id === id })));
  };
  const submit = (withImage = false) => {
    if (!errors.check(questionProblems({ ...values, options }))) return;
    mutation.mutate({
      withImage,
      body: {
        type,
        prompt: values.prompt.trim(),
        points: Number(values.points),
        explanation: values.explanation.trim(),
        isActive: values.isActive,
        options: toOptionBody(type, options),
      },
    });
  };

  const renderCorrect = (option, index) => (
    <label className={styles.radio}>
      <input
        type={type === 'multiple_choice' ? 'checkbox' : 'radio'}
        name={groupName}
        checked={option.isCorrect}
        onChange={(event) => markCorrect(option.id, event.target.checked)}
        aria-label={`Lựa chọn ${index + 1} là đáp án đúng`}
      />
    </label>
  );
  const renderContent = (option, index) => {
    const setContent = (event) => change(option.id, { content: event.target.value });
    if (type !== 'matching') return <TextField className={styles.content} label={`${texts.item} ${index + 1}`} maxLength={500} value={option.content} onChange={setContent} />;
    return (
      <div className={styles.sides}>
        <TextField label={`Vế trái ${index + 1}`} maxLength={500} value={option.content} onChange={setContent} />
        <TextField label={`Vế phải ${index + 1}`} maxLength={500} value={option.matchContent} onChange={(event) => change(option.id, { matchContent: event.target.value })} />
      </div>
    );
  };

  return (
    <Dialog title={question ? 'Sửa câu hỏi' : 'Thêm câu hỏi'} onClose={onClose} busy={mutation.isPending} wide>
      <Form onSubmit={() => submit()} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <div className={formStyles.grid}>
          <SelectField label="Dạng câu hỏi" options={toOptions(QUESTION_TYPES)} error={errors.fields.type} {...bind('type')} onChange={(event) => changeType(event.target.value)} />
          <TextField label="Điểm" type="number" min={1} max={100} step={1} inputMode="numeric" required error={errors.fields.points} {...bind('points')} />
        </div>
        <TextareaField label="Câu hỏi" rows={3} required error={errors.fields.prompt} {...bind('prompt')} />
        <fieldset aria-describedby={errors.fields.options ? `${groupName}-error` : undefined}>
          <legend className={styles.legend}>{texts.legend}</legend>
          {type === 'true_false' ? (
            <div className={styles.options}>
              {options.map((option, index) => (
                <div key={option.id} className={styles.option}>
                  {renderCorrect(option, index)}
                  <span>{option.content}</span>
                </div>
              ))}
            </div>
          ) : (
            <SortableList
              items={options}
              nameOf={(_option, index) => `${texts.item} ${index + 1}`}
              onMove={(from, to) => setOptions(arrayMove(options, from, to))}
              className={styles.options}
              rowClassName={cx(styles.option, type === 'matching' && styles.pair)}
            >
              {(option, index, handle) => (
                <>
                  {handle}
                  {type.endsWith('_choice') && renderCorrect(option, index)}
                  {renderContent(option, index)}
                  <IconButton icon={Trash2} label={`Bỏ ${texts.item.toLowerCase()} ${index + 1}`} disabled={options.length <= min} onClick={() => setOptions(options.filter(({ id }) => id !== option.id))} />
                </>
              )}
            </SortableList>
          )}
          <FieldError id={`${groupName}-error`}>{errors.fields.options}</FieldError>
          {options.length < max && (
            <Button variant="ghost" icon={Plus} onClick={() => setOptions([...options, newOption()])}>
              {texts.add}
            </Button>
          )}
        </fieldset>
        <TextareaField label="Giải thích đáp án" hint="Học sinh thấy sau khi nộp bài. Có thể để trống." rows={3} maxLength={MAX_EXPLANATION} error={errors.fields.explanation} {...bind('explanation')} />
        <CheckboxField label="Đang sử dụng" hint="Bỏ chọn thì học sinh không gặp câu này, kết quả cũ vẫn giữ nguyên" {...bindCheckbox('isActive')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          {!question && (
            <Button icon={Image} disabled={mutation.isPending} onClick={() => submit(true)}>
              Lưu và thêm ảnh
            </Button>
          )}
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Lưu câu hỏi
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
