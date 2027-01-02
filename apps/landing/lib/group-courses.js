import { t } from './language.js';

const LEVELS = { basic: 'Cơ bản', intermediate: 'Trung cấp', advanced: 'Nâng cao' };

// API đã xếp theo chương trình rồi thứ tự học, ở đây chỉ gom nhóm và giữ nguyên thứ tự.
export function groupCourses(courses) {
  const groups = new Map();
  for (const course of courses) {
    const name = course.category || t('Khóa học khác');
    groups.set(name, [...(groups.get(name) ?? []), course]);
  }
  return [...groups].map(([name, items]) => ({ name, items }));
}

// Admin đã chọn khóa nổi bật thì theo đúng thứ tự đã chọn, chưa chọn thì lấy khóa đầu của mỗi chương trình.
export function pickFeatured(courses, ids) {
  const chosen = ids.map((id) => courses.find((course) => course.id === id)).filter(Boolean);
  return chosen.length > 0 ? chosen : groupCourses(courses).slice(0, 6).map(({ items }) => items[0]);
}

export const levelOf = ({ level }) => (LEVELS[level] ? t(LEVELS[level]) : null);

export function gradesOf({ gradeFrom, gradeTo }) {
  if (gradeFrom && gradeTo) return gradeFrom === gradeTo ? t('Lớp {grade}', { grade: gradeFrom }) : t('Lớp {from}-{to}', { from: gradeFrom, to: gradeTo });
  if (gradeFrom) return t('Từ lớp {grade}', { grade: gradeFrom });
  return gradeTo ? t('Đến lớp {grade}', { grade: gradeTo }) : null;
}

export const durationOf = ({ sessionCount, sessionMinutes }) =>
  sessionCount ? [t('{count} buổi', { count: sessionCount }), sessionMinutes && t('{count} phút', { count: sessionMinutes })].filter(Boolean).join(' x ') : null;

export const sessionsOf = ({ fromSession, toSession }) => (fromSession === toSession ? t('Buổi {from}', { from: fromSession }) : t('Buổi {from}-{to}', { from: fromSession, to: toSession }));

export function lengthOf({ sessionCount, overview, lessonCount }) {
  // Khóa nhập từ trước ghi thời lượng ngay trong phần tổng quan.
  const sessions = sessionCount || Number(/^Thời lượng: (\d+) buổi$/m.exec(overview ?? '')?.[1]);
  if (sessions) return t('{count} buổi', { count: sessions });
  return lessonCount > 0 ? t('{count} bài học', { count: lessonCount }) : null;
}
