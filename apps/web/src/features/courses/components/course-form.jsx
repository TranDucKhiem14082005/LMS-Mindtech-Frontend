import { useId } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField, SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { COURSE_STATUS, toOptions } from '../../../utils/labels.js';
import { useCategories } from '../hooks/use-course.js';

const TEXT_AREAS = [
  ['description', 'Mô tả khóa học'],
  ['objectives', 'Mục tiêu đào tạo'],
  ['audience', 'Đối tượng phù hợp'],
  ['prerequisites', 'Yêu cầu đầu vào'],
  ['overview', 'Nội dung tổng quan'],
];
const FIELDS = ['code', 'name', 'category', 'status', 'isPublic', ...TEXT_AREAS.map(([key]) => key)];
const toValues = (course) => ({
  code: course?.code ?? '',
  name: course?.name ?? '',
  category: course?.category ?? '',
  status: course?.status ?? 'draft',
  isPublic: course?.isPublic ?? false,
  ...Object.fromEntries(TEXT_AREAS.map(([key]) => [key, course?.[key] ?? ''])),
});

export function CourseForm({ course, mutation }) {
  const isNew = !course;
  const listId = useId();
  const categories = useCategories();
  const { values, changes, isDirty, bind, bindCheckbox, reset } = useForm(toValues(course));
  const errors = useFormErrors(mutation.error, FIELDS);

  const submit = () => {
    const isValid = errors.check({
      code: !/^[A-Za-z0-9._-]+$/.test(values.code.trim()) && (values.code.trim() ? 'Chỉ dùng chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.' : 'Nhập mã khóa học.'),
      name: !values.name.trim() && 'Nhập tên khóa học.',
    });
    if (!isValid) return;
    const body = Object.fromEntries(
      Object.entries(isNew ? values : changes).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]),
    );
    if (body.category === '') body.category = null;
    if (isNew && body.category === null) delete body.category;
    mutation.mutate(body, { onSuccess: (saved) => !isNew && reset(toValues(saved)) });
  };

  return (
    <Form onSubmit={submit} errors={errors.fields} narrow>
      <UnsavedGuard isDirty={isDirty && !(isNew && mutation.isSuccess)} />
      <Alert tone="error">{errors.form}</Alert>
      <div className={formStyles.grid}>
        <TextField label="Tên khóa học" required maxLength={200} error={errors.fields.name} {...bind('name')} />
        <TextField label="Mã khóa học" required maxLength={50} error={errors.fields.code} {...bind('code')} />
        <TextField label="Danh mục" list={listId} maxLength={100} error={errors.fields.category} {...bind('category')} />
        <SelectField label="Trạng thái" hint="Học sinh chỉ vào được khóa đang hoạt động" options={toOptions(COURSE_STATUS)} error={errors.fields.status} {...bind('status')} />
      </div>
      <datalist id={listId}>{categories.data?.map((name) => <option key={name} value={name} />)}</datalist>
      <CheckboxField label="Công khai trên trang giới thiệu" hint="Khách xem được phần giới thiệu khi khóa đang hoạt động, không xem được bài học" {...bindCheckbox('isPublic')} />
      {TEXT_AREAS.map(([key, label]) => (
        <TextareaField key={key} label={label} rows={4} error={errors.fields[key]} {...bind(key)} />
      ))}
      <div className={formStyles.actions}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isNew && !isDirty}>
          {isNew ? 'Tạo khóa học' : 'Lưu thay đổi'}
        </Button>
      </div>
    </Form>
  );
}
