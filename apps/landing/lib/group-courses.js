import { CATEGORIES } from './content.js';

const OTHER = 'Khóa học khác';
const ORDER = CATEGORIES.map(({ name }) => name);
const rank = (name) => (name === OTHER ? Infinity : ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);

export function groupCourses(courses) {
  const groups = new Map();
  for (const course of courses) {
    const name = course.category || OTHER;
    groups.set(name, [...(groups.get(name) ?? []), course]);
  }
  return [...groups].map(([name, items]) => ({ name, items })).sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, 'vi'));
}

export const durationOf = (course) => /^Thời lượng: (\d+ buổi)$/m.exec(course.overview ?? '')?.[1] ?? null;
