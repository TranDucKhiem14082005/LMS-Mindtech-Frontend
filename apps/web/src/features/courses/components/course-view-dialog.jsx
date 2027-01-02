import { Pencil } from 'lucide-react';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import formStyles from '../../../components/form.module.css';
import { t } from '../../../i18n/i18n.js';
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
          [t('Mã khóa học'), course.code],
          [t('Chương trình'), course.category ?? t('Chưa xếp')],
          [t('Trình độ'), COURSE_LEVEL[course.level]?.label],
          [t('Khối lớp'), formatGrades(course)],
          [t('Học sau'), course.previous?.name],
          [t('Trạng thái'), <StatusBadge key="status" map={COURSE_STATUS} value={course.status} />],
          [t('Công khai'), course.isPublic ? t('Có') : t('Không')],
          [t('Lớp học'), t('{active} đang học / {total} lớp', { active: course.activeClassCount ?? 0, total: course.classCount ?? 0 })],
          [t('Học sinh', { context: 'many' }), course.studentCount],
          [t('Thời lượng'), formatLength(course)],
          [t('Số bài học'), course.lessonCount],
          ...COURSE_PARTS.map(([key, label]) => [label, course[key]]),
          [t('Ngày tạo'), formatDateTime(course.createdAt)],
        ]}
      />
      <DialogActions>
        <Button onClick={onClose}>{t('Đóng')}</Button>
        <ButtonLink to={`/admin/courses/${course.id}/edit`} icon={Pencil}>
          {t('Sửa')}
        </ButtonLink>
        <ButtonLink to={`/admin/courses/${course.id}`} variant="primary">
          {t('Vào khóa học')}
        </ButtonLink>
      </DialogActions>
    </Dialog>
  );
}
