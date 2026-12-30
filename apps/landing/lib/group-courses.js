const OTHER = 'Khóa học khác';
const LEVELS = { basic: 'Cơ bản', intermediate: 'Trung cấp', advanced: 'Nâng cao' };

// API đã xếp theo chương trình rồi thứ tự học, ở đây chỉ gom nhóm và giữ nguyên thứ tự.
export function groupCourses(courses) {
  const groups = new Map();
  for (const course of courses) {
    const name = course.category || OTHER;
    groups.set(name, [...(groups.get(name) ?? []), course]);
  }
  return [...groups].map(([name, items]) => ({ name, items }));
}

// Admin đã chọn khóa nổi bật thì theo đúng thứ tự đã chọn, chưa chọn thì lấy khóa đầu của mỗi chương trình.
export function pickFeatured(courses, ids) {
  const chosen = ids.map((id) => courses.find((course) => course.id === id)).filter(Boolean);
  return chosen.length > 0 ? chosen : groupCourses(courses).slice(0, 6).map(({ items }) => items[0]);
}

export const levelOf = ({ level }) => LEVELS[level] ?? null;

export function gradesOf({ gradeFrom, gradeTo }) {
  if (gradeFrom && gradeTo) return gradeFrom === gradeTo ? `Lớp ${gradeFrom}` : `Lớp ${gradeFrom}-${gradeTo}`;
  if (gradeFrom) return `Từ lớp ${gradeFrom}`;
  return gradeTo ? `Đến lớp ${gradeTo}` : null;
}

export const durationOf = ({ sessionCount, sessionMinutes }) =>
  sessionCount ? [`${sessionCount} buổi`, sessionMinutes && `${sessionMinutes} phút`].filter(Boolean).join(' x ') : null;

export const sessionsOf = ({ fromSession, toSession }) => (fromSession === toSession ? `Buổi ${fromSession}` : `Buổi ${fromSession}-${toSession}`);

export const lengthOf = ({ sessionCount, overview, lessonCount }) =>
  (sessionCount ? `${sessionCount} buổi` : null) ?? /^Thời lượng: (\d+ buổi)$/m.exec(overview ?? '')?.[1] ?? (lessonCount > 0 ? `${lessonCount} bài học` : null);
