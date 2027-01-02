import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField, SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { COURSE_LEVEL, COURSE_STATUS, toOptions } from '../../../utils/labels.js';
import { usePrograms } from '../../programs/hooks/use-programs.js';
import { groupCourses } from '../course-groups.js';
import { CURRICULUM_FIELDS, curriculumProblems, toCurriculumBody, toCurriculumValues } from '../curriculum-form.js';
import { useAllCourses } from '../hooks/use-course.js';
import { CurriculumFields } from './curriculum-fields.jsx';
import { FieldRow, FormPanel, SaveBar } from './form-panel.jsx';

const TEXT_AREAS = [
  ['description', t('Mô tả khóa học')],
  ['objectives', t('Mục tiêu đào tạo')],
  ['audience', t('Đối tượng phù hợp')],
  ['prerequisites', t('Yêu cầu đầu vào')],
  ['overview', t('Nội dung tổng quan')],
];
const NULLABLE = ['programId', 'level', 'gradeFrom', 'gradeTo', 'previousId'];
const GRADES = Array.from({ length: 12 }, (_, index) => [String(index + 1), t('Lớp {index}', { index: index + 1 })]);
const FIELDS = ['code', 'name', 'status', 'isPublic', ...NULLABLE, ...TEXT_AREAS.map(([key]) => key), ...CURRICULUM_FIELDS];

const toValues = (course, programId = '') => ({
  code: course?.code ?? '',
  name: course?.name ?? '',
  programId: course?.programId ?? programId,
  level: course?.level ?? '',
  gradeFrom: String(course?.gradeFrom ?? ''),
  gradeTo: String(course?.gradeTo ?? ''),
  previousId: course?.previousId ?? '',
  status: course?.status ?? 'draft',
  isPublic: course?.isPublic ?? false,
  ...Object.fromEntries(TEXT_AREAS.map(([key]) => [key, course?.[key] ?? ''])),
  ...toCurriculumValues(course),
});

function toBodyValue(key, value) {
  if (NULLABLE.includes(key)) {
    if (value === '') return null;
    return key.startsWith('grade') ? Number(value) : value;
  }
  return typeof value === 'string' ? value.trim() : value;
}

const codeProblem = (code) => {
  if (!code) return t('Nhập mã khóa học.');
  return !/^[A-Za-z0-9._-]+$/.test(code) && t('Chỉ dùng chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.');
};

function PreviousCourseField({ courseId, programs, ...rest }) {
  const courses = useAllCourses();
  const groups = groupCourses(programs, (courses.data ?? []).filter(({ id }) => id !== courseId)).filter((group) => group.courses.length > 0);
  return (
    <SelectField label={t('Khóa nên học trước')} hint={t('Chỉ để gợi ý, không chặn đăng ký')} {...rest}>
      <option value="">{courses.isPending ? t('Đang tải khóa học...') : t('Không có')}</option>
      {groups.map(({ program, courses: items }) => (
        <optgroup key={program.id ?? 'none'} label={program.name}>
          {items.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </optgroup>
      ))}
    </SelectField>
  );
}

export function CourseForm({ course, defaultProgramId, mutation }) {
  const isNew = !course;
  const programs = usePrograms();
  const { values, changes, isDirty, setValue, bind, bindCheckbox, reset } = useForm(toValues(course, defaultProgramId));
  const errors = useFormErrors(mutation.error, FIELDS);

  const submit = () => {
    const isValid = errors.check({
      name: !values.name.trim() && t('Nhập tên khóa học.'),
      code: codeProblem(values.code.trim()),
      gradeTo: values.gradeFrom && values.gradeTo && Number(values.gradeTo) < Number(values.gradeFrom) && t('Lớp kết thúc phải bằng hoặc lớn hơn lớp bắt đầu.'),
      ...curriculumProblems(values),
    });
    if (!isValid) return;
    const entries = Object.entries(isNew ? values : changes).filter(([key]) => !CURRICULUM_FIELDS.includes(key));
    const body = { ...Object.fromEntries(entries.map(([key, value]) => [key, toBodyValue(key, value)])), ...toCurriculumBody(values, Object.keys(changes)) };
    mutation.mutate(body, { onSuccess: (saved) => !isNew && reset(toValues(saved)) });
  };

  return (
    <Form onSubmit={submit} errors={errors.fields}>
      <UnsavedGuard isDirty={isDirty && !(isNew && mutation.isSuccess)} />
      <Alert tone="error">{errors.form}</Alert>
      <FormPanel title={t('Thông tin chính')}>
        <TextField label={t('Tên khóa học')} required maxLength={200} error={errors.fields.name} {...bind('name')} />
        <FieldRow>
          <TextField label={t('Mã khóa học')} required maxLength={50} error={errors.fields.code} {...bind('code')} />
          <SelectField label={t('Trạng thái')} options={toOptions(COURSE_STATUS)} error={errors.fields.status} {...bind('status')} />
        </FieldRow>
        {values.status !== 'active' && <Alert>{t('Học sinh chỉ vào được khóa đang hoạt động.')}</Alert>}
        <CheckboxField label={t('Công khai trên trang giới thiệu')} hint={t('Khách xem được phần giới thiệu khi khóa đang hoạt động, không xem được bài học')} {...bindCheckbox('isPublic')} />
      </FormPanel>
      <FormPanel title={t('Vị trí trong chương trình')} description={t('Dùng để xếp khóa từ cơ bản đến nâng cao. Khóa mới đứng cuối chương trình, đổi thứ tự ở trang Khóa học.')}>
        <FieldRow>
          <SelectField label={t('Chương trình')} options={[['', programs.isPending ? t('Đang tải chương trình...') : t('Chưa xếp chương trình')], ...(programs.data ?? []).map(({ id, name }) => [id, name])]} error={errors.fields.programId} {...bind('programId')} />
          <SelectField label={t('Trình độ')} options={[['', t('Chưa xếp trình độ')], ...toOptions(COURSE_LEVEL)]} error={errors.fields.level} {...bind('level')} />
        </FieldRow>
        <FieldRow>
          <SelectField label={t('Từ khối lớp')} options={[['', t('Chưa chọn')], ...GRADES]} error={errors.fields.gradeFrom} {...bind('gradeFrom')} />
          <SelectField label={t('Đến khối lớp')} options={[['', values.gradeFrom ? t('Trở lên') : t('Chưa chọn')], ...GRADES]} error={errors.fields.gradeTo} {...bind('gradeTo')} />
        </FieldRow>
        <PreviousCourseField courseId={course?.id} programs={programs.data ?? []} error={errors.fields.previousId} {...bind('previousId')} />
      </FormPanel>
      <FormPanel title={t('Giới thiệu khóa học')} description={t('Phụ huynh và học sinh đọc phần này trước khi đăng ký.')}>
        {TEXT_AREAS.map(([key, label]) => (
          <TextareaField key={key} label={label} rows={4} error={errors.fields[key]} {...bind(key)} />
        ))}
      </FormPanel>
      <CurriculumFields values={values} setValue={setValue} bind={bind} errors={errors.fields} />
      <SaveBar isSticky={isNew || isDirty} note={!isNew && isDirty ? t('Có thay đổi chưa lưu') : ''}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isNew && !isDirty}>
          {isNew ? t('Tạo khóa học') : t('Lưu thay đổi')}
        </Button>
      </SaveBar>
    </Form>
  );
}
