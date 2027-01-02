import { EntityPicker } from '../../../components/entity-picker.jsx';
import { t } from '../../../i18n/i18n.js';
import { COURSE_STATUS } from '../../../utils/labels.js';
import { listCourses } from '../../courses/api/courses-api.js';

export function CoursePicker(props) {
  return (
    <EntityPicker
      searchLabel={t('Tìm khóa học theo tên, mã')}
      queryKey={['courses']}
      fetchPage={listCourses}
      renderItem={(item) => ({ title: item.name, detail: `${item.code} - ${COURSE_STATUS[item.status].label}` })}
      emptyText={t('Không tìm thấy khóa học.')}
      {...props}
    />
  );
}
