import { useId, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { CheckboxField, FieldError, SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { QUESTION_TYPES, toOptions } from '../../../utils/labels.js';
import { createQuestion, updateQuestion } from '../api/questions-api.js';
import { MAX_OPTIONS, MIN_OPTIONS, questionProblems, TRUE_FALSE } from '../question-rules.js';
import styles from './question-dialog.module.css';

function toValues(question) {
  if (!question) return { type: 'single_choice', prompt: '', points: '1', isActive: true };
  const { type, prompt, points, isActive } = question;
  return { type, prompt, points: String(points), isActive };
}

export function QuestionDialog({ lessonId, question, onClose }) {
  const groupName = useId();
  const { values, setValue, bind, bindCheckbox } = useForm(toValues(question));
  const [options, setOptions] = useState(question?.options.map(({ content }) => content) ?? ['', '']);
  const [correctIndex, setCorrectIndex] = useState(() => {
    const index = question?.options.findIndex(({ isCorrect }) => isCorrect) ?? -1;
    return index >= 0 ? index : null;
  });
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
    setOptions(type === 'true_false' ? TRUE_FALSE : ['', '']);
    setCorrectIndex(null);
  };
  const removeOption = (index) => {
    setOptions(options.filter((_, position) => position !== index));
    if (correctIndex === index) setCorrectIndex(null);
    else if (correctIndex > index) setCorrectIndex(correctIndex - 1);
  };
  const submit = () => {
    if (!errors.check(questionProblems({ ...values, options, correctIndex }))) return;
    mutation.mutate({
      type: values.type,
      prompt: values.prompt.trim(),
      points: Number(values.points),
      isActive: values.isActive,
      options: options.map((content, index) => ({ content: content.trim(), isCorrect: index === correctIndex })),
    });
  };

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
          <div className={styles.options}>
            {options.map((content, index) => (
              <div key={index} className={styles.option}>
                <label className={styles.radio}>
                  <input type="radio" name={groupName} checked={correctIndex === index} onChange={() => setCorrectIndex(index)} aria-label={`Lựa chọn ${index + 1} là đáp án đúng`} />
                </label>
                {isTrueFalse ? (
                  <span>{content}</span>
                ) : (
                  <>
                    <TextField className={styles.content} label={`Lựa chọn ${index + 1}`} maxLength={500} value={content} onChange={(event) => setOptions(options.map((item, position) => (position === index ? event.target.value : item)))} />
                    <IconButton icon={Trash2} label={`Bỏ lựa chọn ${index + 1}`} disabled={options.length <= MIN_OPTIONS} onClick={() => removeOption(index)} />
                  </>
                )}
              </div>
            ))}
          </div>
          <FieldError id={`${groupName}-error`}>{errors.fields.options}</FieldError>
          {!isTrueFalse && options.length < MAX_OPTIONS && (
            <Button variant="ghost" icon={Plus} onClick={() => setOptions([...options, ''])}>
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
