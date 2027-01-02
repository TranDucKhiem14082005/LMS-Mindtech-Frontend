import { BookOpen, CircleCheck, FilePlus2, LockOpen, PackageCheck, PencilLine } from 'lucide-react';
import { t } from '../../i18n/i18n.js';

const ICONS = { course_granted: BookOpen, lesson_opened: LockOpen, lesson_completed: CircleCheck, content_added: FilePlus2, essay_graded: PencilLine, submission_reviewed: PackageCheck };

export const NOTIFICATION_TYPES = {
  teacher: [
    ['course_granted', t('Khi được phân công khóa học')],
    ['lesson_completed', t('Khi học sinh hoàn thành bài học')],
  ],
  student: [
    ['course_granted', t('Khi được vào khóa học mới')],
    ['lesson_opened', t('Khi có bài học được mở')],
    ['content_added', t('Khi bài đã mở có nội dung mới')],
    ['essay_graded', t('Khi giáo viên chấm xong bài tự luận')],
    ['submission_reviewed', t('Khi giáo viên đánh giá sản phẩm em nộp')],
  ],
};

export function describeNotification({ type, course, lesson, actor }, role) {
  const coursePath = `/${role}/courses/${course.id}`;
  const lessonPath = `/${role}/lessons/${lesson?.id}`;
  const texts = {
    course_granted: { title: role === 'teacher' ? t('Bạn được phân công khóa học') : t('Em được vào khóa học mới'), detail: course.name, to: coursePath },
    lesson_opened: { title: t('Bài học mới đã mở'), detail: `${lesson?.title} - ${course.name}`, to: lessonPath },
    lesson_completed: { title: t('{fullName} đã hoàn thành bài học', { fullName: actor?.fullName }), detail: `${lesson?.title} - ${course.name}`, to: `${coursePath}/students/${actor?.id}` },
    content_added: { title: t('Bài học có nội dung mới'), detail: `${lesson?.title} - ${course.name}`, to: lessonPath },
    essay_graded: { title: t('Bài tự luận của em đã được chấm'), detail: `${lesson?.title} - ${course.name}`, to: `${coursePath}/progress/${lesson?.id}` },
    submission_reviewed: { title: t('Sản phẩm của em đã được đánh giá'), detail: `${lesson?.title} - ${course.name}`, to: `${lessonPath}#nop-san-pham` },
  };
  return { icon: ICONS[type], ...texts[type] };
}
