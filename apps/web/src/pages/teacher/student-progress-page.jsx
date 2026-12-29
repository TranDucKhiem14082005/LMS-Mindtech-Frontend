import { useParams } from 'react-router-dom';
import { StudentProgressView } from '../../features/progress/components/student-progress-view.jsx';

export function StudentProgressPage() {
  const { courseId, studentId } = useParams();
  return <StudentProgressView courseId={courseId} studentId={studentId} backTo={`/teacher/courses/${courseId}?tab=students`} />;
}
