import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { COURSE_PARTS } from './course-info.jsx';

export function CourseIntroDialog({ course, onClose }) {
  return (
    <Dialog title={course.name} onClose={onClose} wide>
      <DetailList items={[['Số bài học', course.lessonCount], ...COURSE_PARTS.map(([key, label]) => [label, course[key]])]} />
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
}
