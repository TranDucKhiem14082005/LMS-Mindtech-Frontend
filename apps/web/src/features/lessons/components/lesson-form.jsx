import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { updateLesson } from '../api/lessons-api.js';
import { MarkdownField } from './markdown-field.jsx';

const toValues = ({ title, content, practiceGuide, isActive, completeOnView }) => ({
  title,
  content: content ?? '',
  practiceGuide: practiceGuide ?? '',
  isActive,
  completeOnView,
});

export function LessonForm({ lesson, hasActiveQuestions }) {
  const { values, changes, isDirty, bind, bindCheckbox, commit } = useForm(toValues(lesson));
  const mutation = useApiMutation((body) => updateLesson(lesson.id, body), {
    invalidate: ['lesson', 'lessons', 'course', 'courses'],
    toastError: false,
    successMessage: 'Đã lưu bài học.',
    onSuccess: (_saved, sent) => commit(sent),
  });
  const errors = useFormErrors(mutation.error, Object.keys(values));

  return (
    <Form onSubmit={() => errors.check({ title: !values.title.trim() && 'Nhập tên bài học.' }) && mutation.mutate(changes)} errors={errors.fields}>
      <UnsavedGuard isDirty={isDirty} />
      <Alert tone="error">{errors.form}</Alert>
      {hasActiveQuestions === false && !values.completeOnView && (
        <Alert tone="warning">
          <strong>Học sinh chưa hoàn thành được bài này.</strong> Bài chưa có câu hỏi ôn tập đang dùng. Thêm câu hỏi, hoặc bật "Hoàn thành khi đã xem".
        </Alert>
      )}
      <TextField label="Tên bài học" required maxLength={200} error={errors.fields.title} {...bind('title')} />
      <MarkdownField label="Nội dung bài học" rows={14} error={errors.fields.content} {...bind('content')} />
      <MarkdownField label="Hướng dẫn thực hành, yêu cầu sản phẩm" rows={6} error={errors.fields.practiceGuide} {...bind('practiceGuide')} />
      <CheckboxField label="Đang sử dụng" hint="Bỏ chọn để ẩn bài: giáo viên và học sinh không thấy, dù bài đã mở" {...bindCheckbox('isActive')} />
      <CheckboxField label="Hoàn thành khi đã xem" hint="Chỉ áp dụng khi bài không có câu hỏi ôn tập đang dùng" {...bindCheckbox('completeOnView')} />
      <div className={formStyles.actions}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isDirty}>
          Lưu bài học
        </Button>
        {isDirty && <span className={formStyles.muted}>Có thay đổi chưa lưu</span>}
      </div>
    </Form>
  );
}
