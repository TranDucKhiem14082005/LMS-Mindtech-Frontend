import { Pencil } from 'lucide-react';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import formStyles from '../../../components/form.module.css';
import { formatDateTime, formatGrades, formatLength } from '../../../utils/format.js';
import { COURSE_LEVEL, COURSE_STATUS } from '../../../utils/labels.js';
import { COURSE_PARTS } from './course-info.jsx';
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
          ['Chương trình', course.category ?? 'Chưa xếp'],
          ['Trình độ', COURSE_LEVEL[course.level]?.label],
          ['Khối lớp', formatGrades(course)],
          ['Học sau', course.previous?.name],
          ['Trạng thái', <StatusBadge key="status" map={COURSE_STATUS} value={course.status} />],
          ['Công khai', course.isPublic ? 'Có' : 'Không'],
          ['Lớp học', `${course.activeClassCount ?? 0} đang học / ${course.classCount ?? 0} lớp`],
          ['Học sinh', course.studentCount],
          ['Thời lượng', formatLength(course)],
          ['Số bài học', course.lessonCount],
          ...COURSE_PARTS.map(([key, label]) => [label, course[key]]),
          ['Ngày tạo', formatDateTime(course.createdAt)],
        ]}
      />
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
        <ButtonLink to={`/admin/courses/${course.id}/edit`} icon={Pencil}>
          Sửa
        </ButtonLink>
        <ButtonLink to={`/admin/courses/${course.id}`} variant="primary">
          Vào khóa học
        </ButtonLink>
      </DialogActions>
    </Dialog>
  );
}
