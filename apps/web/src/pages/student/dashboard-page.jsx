import { Link } from 'react-router-dom';
import { CirclePlay, Lock } from 'lucide-react';
import { Badge } from '../../components/badge.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { LessonProgressBar } from '../../components/progress-bar.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { CourseThumbnail } from '../../features/courses/components/course-thumbnail.jsx';
import { NoCourses } from '../../features/courses/components/no-courses.jsx';
import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { PendingBadge } from '../../features/quiz/components/pending-badge.jsx';
import { formatDateTime } from '../../utils/format.js';
import { ClassLine } from './class-line.jsx';
import styles from './student-pages.module.css';

function waitingText({ class: courseClass, progress }) {
  if (progress.openedLessons > 0) return 'Em đã học xong các bài đang mở.';
  if (courseClass?.status === 'upcoming') return 'Lớp sắp bắt đầu học. Đến ngày học, giáo viên sẽ mở bài cho em.';
  if (courseClass?.status === 'finished') return 'Lớp đã kết thúc.';
  return 'Chưa có bài nào mở. Giáo viên sẽ mở bài khi đến lượt học.';
}

function CoursePanel({ course }) {
  return (
    <li className={styles.course}>
      <div className={styles.courseHead}>
        <CourseThumbnail course={course} small />
        <h3>
          <Link to={`/student/courses/${course.id}`}>{course.name}</Link>
        </h3>
      </div>
      <ClassLine courseClass={course.class} />
      <LessonProgressBar progress={course.progress} label={`Tiến trình khóa ${course.name}`} showPercent />
      {course.openLessons.length > 0 ? (
        <div className={styles.next}>
          <p className={styles.nextLabel}>Bài đang chờ em học</p>
          {course.openLessons.map((lesson) => (
            <Link key={lesson.id} to={`/student/lessons/${lesson.id}`} className={styles.nextLink}>
              <CirclePlay size={28} aria-hidden="true" />
              <span>
                Bài {lesson.position}. {lesson.title}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        course.class && <p>{waitingText(course)}</p>
      )}
      {course.lockedLessonCount > 0 && (
        <p className={styles.locked}>
          <Lock size={20} aria-hidden="true" />
          Còn {course.lockedLessonCount} bài chưa mở
        </p>
      )}
    </li>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const query = useDashboard();
  return (
    <>
      <PageHeader title={`Chào ${user.fullName}!`} documentTitle="Trang chủ" lead="Hôm nay mình cùng khám phá điều mới nhé." banner />
      <QueryView query={query}>
        {({ courses, recentAttempts }) => (
          <>
            <Section title="Khóa học của em">
              {courses.length === 0 ? (
                <NoCourses />
              ) : (
                <ul className={styles.stack}>
                  {courses.map((course) => (
                    <CoursePanel key={course.id} course={course} />
                  ))}
                </ul>
              )}
            </Section>
            {recentAttempts.length > 0 && (
              <Section title="Kết quả ôn tập gần đây">
                <ul className={styles.results}>
                  {recentAttempts.map((attempt) => (
                    <li key={attempt.attemptId} className={styles.result}>
                      <div className={styles.resultMain}>
                        <strong>{attempt.lessonTitle}</strong>
                        <p className={styles.muted}>
                          {attempt.courseName} - {formatDateTime(attempt.submittedAt)}
                        </p>
                      </div>
                      <span className={styles.score}>
                        {attempt.score}/{attempt.maxScore} điểm
                      </span>
                      <PendingBadge attempt={attempt} />
                      {attempt.isOpen ? (
                        <ButtonLink to={`/student/attempts/${attempt.attemptId}`} aria-label={`Xem kết quả ${attempt.lessonTitle}, ${formatDateTime(attempt.submittedAt)}`}>
                          Xem
                        </ButtonLink>
                      ) : (
                        <Badge icon={Lock}>Bài đang khóa</Badge>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </>
        )}
      </QueryView>
    </>
  );
}
