import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { listCourses } from '../../courses/api/courses-api.js';
import { createConsultation, updateConsultation } from '../api/consultations-api.js';

const PHONE = /^\+?\d(?:[\s.-]?\d){8,11}$/;
const NULLABLE = ['email', 'courseId'];
const toValues = (request) => ({
  parentName: request?.parentName ?? '',
  studentName: request?.studentName ?? '',
  phone: request?.phone ?? '',
  email: request?.email ?? '',
  courseId: request?.course?.id ?? '',
  message: request?.message ?? '',
  note: request?.note ?? '',
});
const FIELDS = Object.keys(toValues());

function problems({ parentName, studentName, phone, email }) {
  return {
    parentName: !parentName.trim() && 'Nhập tên phụ huynh.',
    studentName: !studentName.trim() && 'Nhập tên học sinh.',
    phone: phone.trim() ? !PHONE.test(phone.trim()) && 'Số điện thoại không hợp lệ.' : 'Nhập số điện thoại.',
    email: email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim()) && 'Email không đúng định dạng.',
  };
}

export function ConsultationFormDialog({ request, onClose }) {
  const isNew = !request;
  const { values, changes, isDirty, bind } = useForm(toValues(request));
  const courses = useListQuery(['courses', 'options'], { pageSize: 100, sort: 'name' }, listCourses);
  const mutation = useApiMutation((body) => (isNew ? createConsultation(body) : updateConsultation(request.id, body)), {
    invalidate: ['consultations', 'dashboard'],
    toastError: false,
    successMessage: (saved) => (isNew ? `Đã thêm đăng ký học thử của ${saved.parentName}.` : `Đã lưu đăng ký học thử của ${saved.parentName}.`),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, FIELDS);

  const options = (courses.data?.data ?? []).map(({ id, name }) => [id, name]);
  const current = request?.course;
  if (current && !options.some(([id]) => id === current.id)) options.unshift([current.id, current.name]);

  const submit = () => {
    if (!errors.check(problems(values))) return;
    const entries = Object.entries(isNew ? values : changes).map(([key, value]) => [key, value.trim() || (NULLABLE.includes(key) ? null : '')]);
    mutation.mutate(Object.fromEntries(isNew ? entries.filter(([, value]) => value) : entries));
  };

  return (
    <Dialog title={isNew ? 'Thêm đăng ký học thử' : 'Sửa đăng ký học thử'} onClose={onClose} busy={mutation.isPending} wide>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <div className={formStyles.grid}>
          <TextField label="Tên phụ huynh" required maxLength={100} autoComplete="off" error={errors.fields.parentName} {...bind('parentName')} />
          <TextField label="Tên học sinh" required maxLength={100} autoComplete="off" error={errors.fields.studentName} {...bind('studentName')} />
          <TextField label="Số điện thoại" type="tel" required autoComplete="off" error={errors.fields.phone} {...bind('phone')} />
          <TextField label="Email" type="email" autoComplete="off" error={errors.fields.email} {...bind('email')} />
        </div>
        <SelectField label="Khóa quan tâm" options={[['', 'Cần tư vấn'], ...options]} error={errors.fields.courseId} {...bind('courseId')} />
        <TextareaField label="Lời nhắn" maxLength={2000} error={errors.fields.message} {...bind('message')} />
        <TextareaField label="Ghi chú của trung tâm" maxLength={2000} error={errors.fields.note} {...bind('note')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isNew && !isDirty}>
            {isNew ? 'Thêm đăng ký' : 'Lưu thay đổi'}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
