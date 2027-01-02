import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { usePublicCourse } from '../hooks/use-course.js';
import { CourseCurriculum, hasCurriculum } from './course-curriculum.jsx';
import { partsOf } from './course-info.jsx';

export function CourseIntroDialog({ course, onClose }) {
  const query = usePublicCourse(course.id);
  return (
    <Dialog title={course.name} onClose={onClose} wide>
      <QueryView query={query}>
        {(detail) => (
          <>
            <DetailList items={partsOf(detail)} />
            {hasCurriculum(detail) && <CourseCurriculum course={detail} />}
          </>
        )}
      </QueryView>
      <DialogActions>
        <Button onClick={onClose}>{t('Đóng')}</Button>
      </DialogActions>
    </Dialog>
  );
}
