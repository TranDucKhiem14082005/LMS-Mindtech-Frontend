export const describeSession = ({ course, class: courseClass, teachers }) => ({
  title: courseClass.name,
  to: `/teacher/classes/${courseClass.id}`,
  lines: [course.name, teachers.length > 1 && `Giáo viên: ${teachers.join(', ')}`],
});
