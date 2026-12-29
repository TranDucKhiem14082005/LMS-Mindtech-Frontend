import { Pencil } from 'lucide-react';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import formStyles from '../../../components/form.module.css';
import { formatDateTime } from '../../../utils/format.js';
import { COURSE_STATUS } from '../../../utils/labels.js';
import { CourseThumbnail } from './course-thumbnail.jsx';

export function CourseViewDialog({ course, onClose }) {
  return (
    <Dialog title={course.name} onClose={onClose} wide>
      <div className={formStyles.thumbnail}>
        <CourseThumbnail course={course} />
      </div>
      <DetailList
        items={[
          ['Mã khóa học', course.code],
          ['Danh mục', course.category],
          ['Trạng thái', <StatusBadge key="status" map={COURSE_STATUS} value={course.status} />],
          ['Công khai', course.isPublic ? 'Có' : 'Không'],
          ['Bài đã mở', `${course.openedLessonCount}/${course.lessonCount}`],
          ['Học sinh', course.studentCount],
          ['Mô tả', course.description],
          ['Mục tiêu', course.objectives],
          ['Đối tượng', course.audience],
          ['Yêu cầu', course.prerequisites],
          ['Tổng quan', course.overview],
          ['Ngày tạo', formatDateTime(course.createdAt)],
        ]}
      />
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
        <ButtonLink to={`/admin/courses/${course.id}`}>Mở lộ trình</ButtonLink>
        <ButtonLink to={`/admin/courses/${course.id}/edit`} variant="primary" icon={Pencil}>
          Sửa
        </ButtonLink>
      </DialogActions>
    </Dialog>
  );
}
