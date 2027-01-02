import { useState } from 'react';
import { Image } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { CheckboxField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { countBlanks } from '../../../utils/blanks.js';
import { createQuestion, updateQuestion } from '../api/questions-api.js';
import { createDrafts, draftOf, fitOptions, syncBlanks } from '../option-drafts.js';
import { explanationLabel, MAX_EXPLANATION, questionProblems, toOptionBody } from '../question-rules.js';
import { AnswerFields } from './answer-fields.jsx';
import { PromptField } from './prompt-field.jsx';
import { QuestionTypePicker } from './question-type-picker.jsx';

function toValues(question) {
  if (!question) return { type: 'single_choice', prompt: '', points: '1', explanation: '', isActive: true };
  const { type, prompt, points, explanation, isActive } = question;
  return { type, prompt, points: String(points), explanation: explanation ?? '', isActive };
}

export function QuestionDialog({ lessonId, question, onAddImage, onClose }) {
  const { values, setValue, bind, bindCheckbox } = useForm(toValues(question));
  const [drafts, setDrafts] = useState(() => createDrafts(question));
  const { type, prompt } = values;
  const options = drafts[draftOf(type)];
  const setOptions = (next) => setDrafts({ ...drafts, [draftOf(type)]: next });

  const mutation = useApiMutation(({ body }) => (question ? updateQuestion(question.id, body) : createQuestion(lessonId, body)), {
    invalidate: ['questions', 'lessons', 'lesson', 'lesson-stats'],
    toastError: false,
    successMessage: t('Đã lưu câu hỏi.'),
    onSuccess: (saved, { withImage }) => (withImage ? onAddImage(saved) : onClose()),
  });
  const errors = useFormErrors(mutation.error, ['type', 'prompt', 'points', 'options', 'explanation']);

  const changeType = (next) => {
    errors.check({});
    mutation.reset();
    setValue('type', next);
    setDrafts({ ...drafts, [draftOf(next)]: fitOptions(next, drafts[draftOf(next)], prompt) });
  };
  const changePrompt = (next, caret, answer) => {
    setValue('prompt', next);
    if (type !== 'fill_blank') return;
    const synced = syncBlanks(options, prompt, next, caret);
    const inserted = countBlanks(next.slice(0, caret)) - 1;
    setOptions(answer ? synced.map((option, index) => (index === inserted ? { ...option, content: answer } : option)) : synced);
  };
  const submit = (withImage = false) => {
    if (!errors.check(questionProblems({ ...values, options }))) return;
    mutation.mutate({
      withImage,
      body: {
        type,
        prompt: prompt.trim(),
        points: Number(values.points),
        explanation: values.explanation.trim(),
        isActive: values.isActive,
        options: toOptionBody(type, options),
      },
    });
  };

  return (
    <Dialog title={question ? t('Sửa câu hỏi') : t('Thêm câu hỏi')} onClose={onClose} busy={mutation.isPending} wide>
      <Form onSubmit={() => submit()} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <QuestionTypePicker value={type} onChange={changeType} error={errors.fields.type} startClosed={Boolean(question)} />
        <PromptField value={prompt} hasBlanks={type === 'fill_blank'} error={errors.fields.prompt} onChange={changePrompt} />
        <AnswerFields type={type} options={options} onChange={setOptions} error={errors.fields.options} />
        <TextareaField
          label={explanationLabel(type)}
          hint={type === 'essay' ? t('Người chấm dùng để tham khảo, học sinh thấy sau khi nộp bài. Có thể để trống.') : t('Học sinh thấy sau khi nộp bài. Có thể để trống.')}
          rows={3}
          maxLength={MAX_EXPLANATION}
          error={errors.fields.explanation}
          {...bind('explanation')}
        />
        <div className={formStyles.grid}>
          <TextField label={type === 'essay' ? t('Điểm tối đa') : t('Điểm')} type="number" min={1} max={100} step={1} inputMode="numeric" required error={errors.fields.points} {...bind('points')} />
          <CheckboxField label={t('Đang sử dụng')} hint={t('Bỏ chọn thì học sinh không gặp câu này, kết quả cũ vẫn giữ nguyên')} {...bindCheckbox('isActive')} />
        </div>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          {!question && (
            <Button icon={Image} disabled={mutation.isPending} onClick={() => submit(true)}>
              {t('Lưu và thêm ảnh')}
            </Button>
          )}
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {t('Lưu câu hỏi')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
