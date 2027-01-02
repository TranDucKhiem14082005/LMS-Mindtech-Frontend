import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { CLASS_STATUS, classTitle, toOptions } from '../../../utils/labels.js';
import { useAllCourses } from '../../courses/hooks/use-course.js';
import { FieldRow } from '../../courses/components/form-panel.jsx';
import { createClass, updateClass } from '../api/classes-api.js';
import { CLASS_QUERIES } from '../invalidate.js';
import { TeacherPicker } from './teacher-picker.jsx';

const FIELDS = ['name', 'status', 'startDate', 'endDate', 'note', 'teacherIds'];
const idsOf = (teachers) => teachers.map(({ id }) => id);
const sameIds = (a, b) => idsOf(a).toSorted().join() === idsOf(b).toSorted().join();

function toBody(values) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, key.endsWith('Date') ? value || null : value.trim()]));
}

function CourseField(props) {
  const courses = useAllCourses().data;
  return <SelectField label={t('Khóa học')} required options={[['', courses ? t('Chọn khóa học') : t('Đang tải khóa học...')], ...(courses ?? []).map(({ id, name }) => [id, name])]} {...props} />;
}

// Không có courseId: tạo lớp từ danh sách chung, nên phải chọn khóa.
export function ClassFormDialog({ courseId, courseClass, onClose }) {
  const isNew = !courseClass;
  const assigned = courseClass?.teachers ?? [];
  const [chosenCourseId, setChosenCourseId] = useState('');
  const [teachers, setTeachers] = useState(assigned);
  const { values, changes, isDirty, bind } = useForm({
    name: courseClass?.name ?? '',
    status: courseClass?.status ?? 'upcoming',
    startDate: courseClass?.startDate ?? '',
    endDate: courseClass?.endDate ?? '',
    note: courseClass?.note ?? '',
  });
  const mutation = useApiMutation((body) => (isNew ? createClass(courseId ?? chosenCourseId, body) : updateClass(courseClass.id, body)), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: ({ name }) => (isNew ? t('Đã tạo {name}.', { name: classTitle(name) }) : t('Đã lưu {name}.', { name: classTitle(name) })),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, FIELDS);
  const hasNewTeachers = !sameIds(teachers, assigned);

  const submit = () => {
    const isValid = errors.check({
      courseId: isNew && !courseId && !chosenCourseId && t('Chọn khóa học.'),
      name: !values.name.trim() && t('Nhập tên lớp.'),
      endDate: values.startDate && values.endDate && values.endDate < values.startDate && t('Ngày kết thúc phải sau hoặc trùng ngày khai giảng.'),
    });
    if (!isValid) return;
    const body = toBody(isNew ? values : changes);
    if (hasNewTeachers) body.teacherIds = idsOf(teachers);
    mutation.mutate(body);
  };

  return (
    <Dialog title={isNew ? t('Tạo lớp học') : t('Sửa {name}', { name: classTitle(courseClass.name) })} onClose={onClose} busy={mutation.isPending} wide>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        {isNew && !courseId && <CourseField error={errors.fields.courseId} value={chosenCourseId} onChange={(event) => setChosenCourseId(event.target.value)} />}
        <FieldRow>
          <TextField label={t('Tên lớp')} required maxLength={100} placeholder={t('Ví dụ: Robotics T7 sáng')} error={errors.fields.name} {...bind('name')} />
          <SelectField label={t('Trạng thái')} options={toOptions(CLASS_STATUS)} error={errors.fields.status} {...bind('status')} />
          <TextField label={t('Ngày khai giảng')} type="date" error={errors.fields.startDate} {...bind('startDate')} />
          <TextField label={t('Ngày kết thúc')} type="date" error={errors.fields.endDate} {...bind('endDate')} />
        </FieldRow>
        {values.status === 'upcoming' && <Alert>{t('Chỉ mở bài được khi lớp chuyển sang Đang học.')}</Alert>}
        {values.status === 'finished' && <Alert tone="warning">{t('Lớp đã kết thúc không nhận thêm học sinh và không mở thêm bài.')}</Alert>}
        <TeacherPicker value={teachers} onChange={setTeachers} error={errors.fields.teacherIds} />
        <TextareaField label={t('Ghi chú')} hint={t('Ví dụ: phòng học, dụng cụ cần mang')} rows={3} maxLength={2000} error={errors.fields.note} {...bind('note')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isNew && !isDirty && !hasNewTeachers}>
            {isNew ? t('Tạo lớp') : t('Lưu lớp')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
