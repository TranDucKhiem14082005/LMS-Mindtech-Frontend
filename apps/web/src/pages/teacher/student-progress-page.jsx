import { useParams } from 'react-router-dom';
import { StudentProgressView } from '../../features/progress/components/student-progress-view.jsx';
import { useCourseProgress } from '../../features/progress/hooks/use-progress.js';

export function StudentProgressPage() {
  const { courseId, studentId } = useParams();
  const courseClass = useCourseProgress(courseId, studentId).data?.class;
  return (
    <StudentProgressView
      courseId={courseId}
      studentId={studentId}
      backTo={courseClass ? `/teacher/classes/${courseClass.id}?tab=students` : `/teacher/courses/${courseId}`}
      backLabel={courseClass?.name}
    />
  );
}
