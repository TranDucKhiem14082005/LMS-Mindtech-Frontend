import { t } from '../../i18n/i18n.js';

const fold = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

export const COURSE_NEEDS = { teacher: t('Lớp chưa có giáo viên'), class: t('Học sinh chưa xếp lớp') };
const NEED_COUNTS = { teacher: 'classesWithoutTeacher', class: 'unassignedCount' };
export const needsOf = (courses) => Object.entries(COURSE_NEEDS).filter(([need]) => courses.some((course) => course[NEED_COUNTS[need]] > 0));

export function matchesCourse(course, filter) {
  const { name, code, status, gradeFrom, gradeTo } = course;
  const grade = Number(filter.grade);
  const q = fold(filter.q.trim());
  return (
    (!q || fold(name).includes(q) || fold(code).includes(q)) &&
    (!filter.status || status === filter.status) &&
    (!filter.needs || course[NEED_COUNTS[filter.needs]] > 0) &&
    (!grade || (Boolean(gradeFrom || gradeTo) && (!gradeFrom || gradeFrom <= grade) && (!gradeTo || gradeTo >= grade)))
  );
}

export function gradeOptions(courses) {
  const grades = courses.flatMap(({ gradeFrom, gradeTo }) => [gradeFrom, gradeTo]).filter(Boolean);
  if (grades.length === 0) return [];
  const first = Math.min(...grades);
  return Array.from({ length: Math.max(...grades) - first + 1 }, (_, index) => [String(first + index), t('Lớp {first}', { first: first + index })]);
}

export const NO_PROGRAM = { id: null, name: t('Chưa xếp chương trình'), description: t('Chọn chương trình ở trang sửa khóa học để xếp thứ tự học.') };

// Landing chỉ hiện khóa đang hoạt động và công khai.
export const isOnLanding = ({ status, isPublic }) => status === 'active' && isPublic;

export function groupCourses(programs, courses) {
  const known = new Set(programs.map(({ id }) => id));
  const groups = programs.map((program) => ({ program, courses: courses.filter(({ programId }) => programId === program.id) }));
  const others = courses.filter(({ programId }) => !known.has(programId));
  return others.length ? [...groups, { program: NO_PROGRAM, courses: others }] : groups;
}

export function replaceInProgram(courses, programId, ordered) {
  const queue = [...ordered];
  return courses.map((course) => (course.programId === programId ? queue.shift() : course));
}
