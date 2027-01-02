import { StatusBadge } from '../../../components/badge.jsx';
import { ButtonLink } from '../../../components/button.jsx';
import { PageHeader } from '../../../components/page-header.jsx';
import { QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { CLASS_STATUS } from '../../../utils/labels.js';
import { useCourseProgress } from '../hooks/use-progress.js';
import { StudentProgressDetail } from './progress-detail.jsx';

export function StudentProgressView({ courseId, studentId, backTo, backLabel }) {
  const query = useCourseProgress(courseId, studentId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to={backTo}>{t('Về khóa học')}</ButtonLink>}>
      {(progress) => (
        <>
          <PageHeader
            title={progress.student.fullName}
            backTo={backTo}
            backLabel={backLabel ?? progress.course.name}
            meta={
              <>
                <span>{progress.course.name}</span>
                {progress.class ? (
                  <>
                    <span>{progress.class.name}</span>
                    <StatusBadge map={CLASS_STATUS} value={progress.class.status} />
                  </>
                ) : (
                  <span>{t('Chưa xếp lớp')}</span>
                )}
              </>
            }
          />
          <StudentProgressDetail progress={progress} />
        </>
      )}
    </QueryView>
  );
}
