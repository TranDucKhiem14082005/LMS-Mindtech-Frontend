import { Alert } from '../../../components/alert.jsx';
import { SelectField } from '../../../components/fields.jsx';
import { t } from '../../../i18n/i18n.js';
import { CLASS_STATUS } from '../../../utils/labels.js';
import { useClasses } from '../hooks/use-classes.js';

const describe = ({ name, status, teachers }) =>
  [name, CLASS_STATUS[status].label.toLowerCase(), teachers.map(({ fullName }) => fullName).join(', ')].filter(Boolean).join(' - ');

// value: id lớp hoặc '' (chưa xếp lớp). Lớp đã kết thúc không nhận thêm học sinh nên không liệt kê.
export function ClassSelect({ courseId, value, onChange, excludeId, label = t('Lớp học'), error }) {
  const query = useClasses(courseId);
  const classes = (query.data ?? []).filter(({ id, status }) => status !== 'finished' && id !== excludeId);
  const isEmpty = query.isSuccess && classes.length === 0;
  return (
    <>
      <SelectField
        label={label}
        hint={isEmpty ? t('Khóa này chưa có lớp nhận học sinh. Học sinh sẽ nằm ở mục Chưa xếp lớp.') : t('Học sinh chỉ thấy bài giáo viên đã mở cho lớp này.')}
        options={[['', query.isPending && courseId ? t('Đang tải lớp...') : t('Chưa xếp lớp')], ...classes.map((item) => [item.id, describe(item)])]}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        error={error}
      />
      {query.isError && <Alert tone="error">{query.error.message}</Alert>}
    </>
  );
}
