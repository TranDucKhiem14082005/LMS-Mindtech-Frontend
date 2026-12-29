import { useId, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Plus, Trash2 } from 'lucide-react';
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
import { QUESTION_TYPES, toOptions } from '../../../utils/labels.js';
import { createQuestion, updateQuestion } from '../api/questions-api.js';
import { MAX_OPTIONS, MIN_OPTIONS, questionProblems, TRUE_FALSE } from '../question-rules.js';
import styles from './question-dialog.module.css';

let lastOptionId = 0;
const newOption = (content = '') => ({ id: `option-${++lastOptionId}`, content });

function toOptionState(question) {
  const options = question ? question.options.map(({ content }) => newOption(content)) : [newOption(), newOption()];
  const correct = question?.options.findIndex(({ isCorrect }) => isCorrect) ?? -1;
  return { options, correctId: options[correct]?.id ?? null };
}

function toValues(question) {
  if (!question) return { type: 'single_choice', prompt: '', points: '1', isActive: true };
  const { type, prompt, points, isActive } = question;
  return { type, prompt, points: String(points), isActive };
}

export function QuestionDialog({ lessonId, question, onClose }) {
  const groupName = useId();
  const { values, setValue, bind, bindCheckbox } = useForm(toValues(question));
  const [initial] = useState(() => toOptionState(question));
  const [options, setOptions] = useState(initial.options);
  const [correctId, setCorrectId] = useState(initial.correctId);
  const isTrueFalse = values.type === 'true_false';

  const mutation = useApiMutation((body) => (question ? updateQuestion(question.id, body) : createQuestion(lessonId, body)), {
    invalidate: ['questions', 'lessons', 'lesson'],
    toastError: false,
    successMessage: 'Đã lưu câu hỏi.',
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['type', 'prompt', 'points', 'options']);

  const changeType = (type) => {
    setValue('type', type);
    setOptions((type === 'true_false' ? TRUE_FALSE : ['', '']).map(newOption));
    setCorrectId(null);
  };
  const removeOption = (id) => {
    setOptions(options.filter((option) => option.id !== id));
    if (correctId === id) setCorrectId(null);
  };
  const setContent = (id, content) => setOptions(options.map((option) => (option.id === id ? { ...option, content } : option)));
  const submit = () => {
    const correctIndex = correctId === null ? null : options.findIndex(({ id }) => id === correctId);
    if (!errors.check(questionProblems({ ...values, options: options.map(({ content }) => content), correctIndex }))) return;
    mutation.mutate({
      type: values.type,
      prompt: values.prompt.trim(),
      points: Number(values.points),
      isActive: values.isActive,
      options: options.map(({ id, content }) => ({ content: content.trim(), isCorrect: id === correctId })),
    });
  };

  const renderCorrect = (option, index) => (
    <label className={styles.radio}>
      <input type="radio" name={groupName} checked={correctId === option.id} onChange={() => setCorrectId(option.id)} aria-label={`Lựa chọn ${index + 1} là đáp án đúng`} />
    </label>
  );

  return (
    <Dialog title={question ? 'Sửa câu hỏi' : 'Thêm câu hỏi'} onClose={onClose} busy={mutation.isPending} wide>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <div className={formStyles.grid}>
          <SelectField label="Dạng câu hỏi" options={toOptions(QUESTION_TYPES)} error={errors.fields.type} {...bind('type')} onChange={(event) => changeType(event.target.value)} />
          <TextField label="Điểm" type="number" min={1} max={100} step={1} inputMode="numeric" required error={errors.fields.points} {...bind('points')} />
        </div>
        <TextareaField label="Câu hỏi" rows={3} required error={errors.fields.prompt} {...bind('prompt')} />
        <fieldset aria-describedby={errors.fields.options ? `${groupName}-error` : undefined}>
          <legend className={styles.legend}>Các lựa chọn. Bấm vào nút tròn để chọn đáp án đúng.</legend>
          {isTrueFalse ? (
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
              nameOf={(_option, index) => `Lựa chọn ${index + 1}`}
              onMove={(from, to) => setOptions(arrayMove(options, from, to))}
              className={styles.options}
              rowClassName={styles.option}
            >
              {(option, index, handle) => (
                <>
                  {handle}
                  {renderCorrect(option, index)}
                  <TextField className={styles.content} label={`Lựa chọn ${index + 1}`} maxLength={500} value={option.content} onChange={(event) => setContent(option.id, event.target.value)} />
                  <IconButton icon={Trash2} label={`Bỏ lựa chọn ${index + 1}`} disabled={options.length <= MIN_OPTIONS} onClick={() => removeOption(option.id)} />
                </>
              )}
            </SortableList>
          )}
          <FieldError id={`${groupName}-error`}>{errors.fields.options}</FieldError>
          {!isTrueFalse && options.length < MAX_OPTIONS && (
            <Button variant="ghost" icon={Plus} onClick={() => setOptions([...options, newOption()])}>
              Thêm lựa chọn
            </Button>
          )}
        </fieldset>
        <CheckboxField label="Đang sử dụng" hint="Bỏ chọn thì học sinh không gặp câu này, kết quả cũ vẫn giữ nguyên" {...bindCheckbox('isActive')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Lưu câu hỏi
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
