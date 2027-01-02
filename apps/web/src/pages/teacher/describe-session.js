import { t } from '../../i18n/i18n.js';

export const describeSession = ({ course, class: courseClass, teachers }) => ({
  title: courseClass.name,
  to: `/teacher/classes/${courseClass.id}`,
  lines: [course.name, teachers.length > 1 && t('Giáo viên: {teachers}', { teachers: teachers.join(', ') })],
});
