import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { createProgram, updateProgram } from '../api/programs-api.js';

export function ProgramFormDialog({ program, onClose }) {
  const { values, isDirty, bind } = useForm({ name: program?.name ?? '', description: program?.description ?? '' });
  const mutation = useApiMutation((body) => (program ? updateProgram(program.id, body) : createProgram(body)), {
    invalidate: ['programs', 'courses', 'course'],
    toastError: false,
    successMessage: ({ name }) => (program ? `Đã lưu chương trình ${name}.` : `Đã thêm chương trình ${name}.`),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['name', 'description']);
  const submit = () => errors.check({ name: !values.name.trim() && 'Nhập tên chương trình.' }) && mutation.mutate({ name: values.name.trim(), description: values.description.trim() });

  return (
    <Dialog title={program ? 'Sửa chương trình' : 'Thêm chương trình'} onClose={onClose} busy={mutation.isPending}>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label="Tên chương trình" required maxLength={100} error={errors.fields.name} {...bind('name')} />
        <TextareaField label="Mô tả ngắn" rows={3} maxLength={2000} error={errors.fields.description} {...bind('description')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending} disabled={Boolean(program) && !isDirty}>
            {program ? 'Lưu' : 'Thêm chương trình'}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
