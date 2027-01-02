import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { FormPanel, SaveBar } from '../../courses/components/form-panel.jsx';
import { updateLesson } from '../api/lessons-api.js';
import styles from './lesson-form.module.css';
import { MarkdownField } from './markdown-field.jsx';

const toValues = ({ title, content, practiceGuide, isActive, completeOnView, quizQuestionCount }) => ({
  title,
  content: content ?? '',
  practiceGuide: practiceGuide ?? '',
  isActive,
  completeOnView,
  quizQuestionCount: quizQuestionCount ? String(quizQuestionCount) : '',
});

function toBody({ quizQuestionCount, ...rest }) {
  if (quizQuestionCount === undefined) return rest;
  return { ...rest, quizQuestionCount: quizQuestionCount.trim() ? Number(quizQuestionCount) : null };
}

function countProblem(text) {
  const count = Number(text);
  return text.trim() && !(Number.isInteger(count) && count >= 1 && count <= 1000) && t('Nhập số nguyên từ 1 đến 1000, hoặc để trống.');
}

export function LessonForm({ lesson, activeQuestionCount }) {
  const { values, changes, isDirty, bind, bindCheckbox, commit } = useForm(toValues(lesson));
  const mutation = useApiMutation((sent) => updateLesson(lesson.id, toBody(sent)), {
    invalidate: ['lesson', 'lessons', 'lesson-stats', 'classes', 'class', 'course', 'courses'],
    toastError: false,
    successMessage: t('Đã lưu bài học.'),
    onSuccess: (_saved, sent) => commit(sent),
  });
  const errors = useFormErrors(mutation.error, Object.keys(values));

  return (
    <Form onSubmit={() => errors.check({ title: !values.title.trim() && t('Nhập tên bài học.'), quizQuestionCount: countProblem(values.quizQuestionCount) }) && mutation.mutate(changes)} errors={errors.fields}>
      <UnsavedGuard isDirty={isDirty} />
      <Alert tone="error">{errors.form}</Alert>
      {activeQuestionCount === 0 && !lesson.hasSubmission && !values.completeOnView && (
        <Alert tone="warning">
          <strong>{t('Học sinh chưa hoàn thành được bài này.')}</strong> {t('Bài chưa có câu hỏi ôn tập đang dùng. Thêm câu hỏi, yêu cầu nộp sản phẩm, hoặc bật "Hoàn thành khi đã xem".')}
        </Alert>
      )}
      <div className={styles.columns}>
        <FormPanel title={t('Nội dung')}>
          <TextField label={t('Tên bài học')} required maxLength={200} error={errors.fields.title} {...bind('title')} />
          <MarkdownField label={t('Nội dung bài học')} rows={14} error={errors.fields.content} {...bind('content')} />
          <MarkdownField label={t('Hướng dẫn thực hành, yêu cầu sản phẩm')} rows={6} error={errors.fields.practiceGuide} {...bind('practiceGuide')} />
        </FormPanel>
        <FormPanel title={t('Cài đặt bài học')}>
          <CheckboxField label={t('Đang sử dụng')} hint={t('Bỏ chọn để ẩn bài: giáo viên và học sinh không thấy, dù bài đã mở')} {...bindCheckbox('isActive')} />
          <CheckboxField label={t('Hoàn thành khi đã xem')} hint={t('Chỉ áp dụng khi bài không có câu hỏi ôn tập đang dùng và không yêu cầu nộp sản phẩm')} {...bindCheckbox('completeOnView')} />
          <TextField
            label={t('Số câu mỗi lượt')}
            type="number"
            min={1}
            max={1000}
            step={1}
            inputMode="numeric"
            hint={t('Để trống là dùng mọi câu. Nhập số nhỏ hơn số câu đang dùng{count} thì mỗi lượt làm lấy ngẫu nhiên từng đó câu.', { count: activeQuestionCount === undefined ? '' : t(' ({activeQuestionCount} câu)', { activeQuestionCount }) })}
            error={errors.fields.quizQuestionCount}
            {...bind('quizQuestionCount')}
          />
        </FormPanel>
      </div>
      <SaveBar isSticky={isDirty} note={isDirty ? t('Có thay đổi chưa lưu') : ''}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isDirty}>
          {t('Lưu bài học')}
        </Button>
      </SaveBar>
    </Form>
  );
}
