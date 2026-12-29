import { EntityPicker } from '../../../components/entity-picker.jsx';
import { COURSE_STATUS } from '../../../utils/labels.js';
import { listCourses } from '../../courses/api/courses-api.js';

export function CoursePicker(props) {
  return (
    <EntityPicker
      searchLabel="Tìm khóa học theo tên, mã"
      queryKey={['courses']}
      fetchPage={listCourses}
      renderItem={(item) => ({ title: item.name, detail: `${item.code} - ${COURSE_STATUS[item.status].label}` })}
      emptyText="Không tìm thấy khóa học."
      {...props}
    />
  );
}
