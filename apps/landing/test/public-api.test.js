import { courseImageName } from '@mindtech/design-tokens/course-image-name.js';
import { mergeSiteContent, SITE_DEFAULTS } from '@mindtech/design-tokens/site-content.js';
import { afterEach, expect, test, vi } from 'vitest';
import { phoneHref, splitBold, splitParagraphs } from '../lib/content.js';
import { createPublicApi } from '../lib/create-public-api.js';
import { durationOf, gradesOf, groupCourses, lengthOf, levelOf, sessionsOf, pickFeatured } from '../lib/group-courses.js';
import { listHref, readListParams } from '../lib/list-params.js';

vi.mock('next/headers', () => ({ cookies: () => ({ get: () => undefined }) }));

const api = createPublicApi('http://api.test');
const respond = (status, body) => vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })));

afterEach(() => vi.unstubAllGlobals());

test('đọc danh sách khóa công khai, không dùng cache', async () => {
  respond(200, { data: [{ id: '1' }], meta: { page: 1, pageSize: 12, total: 1 } });
  const result = await api.getCourses({ q: 'robot & máy' });
  expect(result).toMatchObject({ status: 'ok', data: [{ id: '1' }] });
  const [url, options] = fetch.mock.calls[0];
  expect(new URL(url).pathname).toBe('/api/v1/public/courses');
  expect(new URL(url).searchParams.get('q')).toBe('robot & máy');
  expect(new URL(url).searchParams.has('sort')).toBe(false);
  expect(options.cache).toBe('no-store');
});

test('API lỗi hoặc không kết nối được thì trả trạng thái lỗi, không ném ngoại lệ', async () => {
  respond(503, {});
  expect(await api.getCourses()).toEqual({ status: 'error' });
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
  expect(await api.getCourse('x')).toEqual({ status: 'error' });
});

test('khóa không tồn tại hoặc id sai định dạng là không tìm thấy', async () => {
  respond(404, {});
  expect(await api.getCourse('x')).toEqual({ status: 'not-found' });
  respond(400, {});
  expect(await api.getCourse('../users')).toEqual({ status: 'not-found' });
  expect(fetch.mock.calls[0][0]).toBe('http://api.test/api/v1/public/courses/..%2Fusers');
});

test('chuẩn hóa tham số danh sách', () => {
  expect(readListParams({ page: '-3', q: ['  a ', 'b'] })).toEqual({ page: 1, q: 'a', group: '' });
  expect(readListParams({ page: '2' })).toEqual({ page: 2, q: '', group: '' });
  expect(listHref({ page: 2, q: 'a b' })).toBe('/khoa-hoc?q=a+b&page=2');
  expect(listHref({ page: 1, q: '' })).toBe('/khoa-hoc');
});

test('nhóm khóa theo chương trình, giữ đúng thứ tự API trả về', () => {
  const groups = groupCourses([{ id: 1, category: 'Robotics' }, { id: 2, category: 'Lập trình' }, { id: 3, category: 'Lập trình' }, { id: 4, category: null }]);
  expect(groups.map(({ name, items }) => [name, items.map(({ id }) => id)])).toEqual([['Robotics', [1]], ['Lập trình', [2, 3]], ['Khóa học khác', [4]]]);
});

test('khóa nổi bật: theo thứ tự Admin chọn, chưa chọn hoặc đã ẩn hết thì lấy khóa đầu mỗi chương trình', () => {
  const courses = [{ id: 1, category: 'A' }, { id: 2, category: 'A' }, { id: 3, category: 'B' }];
  const ids = (chosen) => pickFeatured(courses, chosen).map(({ id }) => id);
  expect([ids([3, 9, 2]), ids([]), ids([9])]).toEqual([[3, 2], [1, 3], [1, 3]]);
});

test('trình độ, khối lớp và thời lượng của khóa', () => {
  expect(['basic', 'intermediate', 'advanced', null].map((level) => levelOf({ level }))).toEqual(['Cơ bản', 'Trung cấp', 'Nâng cao', null]);
  const grades = (gradeFrom, gradeTo) => gradesOf({ gradeFrom, gradeTo });
  expect([grades(4, 4), grades(4, 6), grades(5, null), grades(null, 9), grades(null, null)]).toEqual(['Lớp 4', 'Lớp 4-6', 'Từ lớp 5', 'Đến lớp 9', null]);
  expect(lengthOf({ overview: 'Thời lượng: 28 buổi', lessonCount: 3 })).toBe('28 buổi');
  expect(lengthOf({ overview: null, lessonCount: 3 })).toBe('3 bài học');
  expect(lengthOf({ overview: '', lessonCount: 0 })).toBeNull();
  expect(lengthOf({ sessionCount: 20, overview: 'Thời lượng: 32 buổi', lessonCount: 9 })).toBe('20 buổi');
  expect([durationOf({ sessionCount: 20, sessionMinutes: 90 }), durationOf({ sessionCount: 20 }), durationOf({})]).toEqual(['20 buổi x 90 phút', '20 buổi', null]);
  expect([sessionsOf({ fromSession: 5, toSession: 5 }), sessionsOf({ fromSession: 6, toSession: 9 })]).toEqual(['Buổi 5', 'Buổi 6-9']);
});

test('chọn ảnh minh họa theo tên rồi đến danh mục', () => {
  const image = (name, category) => courseImageName({ name, category });
  expect([image('Thiết kế 3D Cơ bản', 'Thiết kế số & 3D'), image('Scratch AI', 'Lập trình'), image('AI for School', ''), image('Khóa mới', 'Robotics & IoT'), image('Khóa mới', null)]).toEqual(['3d', 'coding', 'ai', 'robotics', 'digital']);
});

test('nội dung Landing: phần Admin đã sửa thay phần gốc, phần khác và trường mới giữ nguyên', () => {
  const merged = mergeSiteContent({ contact: { title: 'Mới' } });
  expect(merged.contact).toEqual({ ...SITE_DEFAULTS.contact, title: 'Mới' });
  expect(merged.about).toEqual(SITE_DEFAULTS.about);
  expect(mergeSiteContent(undefined)).toMatchObject(SITE_DEFAULTS);
});

test('số điện thoại, đoạn văn và chữ đậm', () => {
  expect([phoneHref('0384 172 272'), phoneHref('+84 384.172.272')]).toEqual(['tel:+84384172272', 'tel:+84384172272']);
  expect(splitParagraphs('Một\n\n\nHai\r\n\r\nBa\nbốn\n')).toEqual(['Một', 'Hai', 'Ba\nbốn']);
  expect(splitBold('a **b** <c>')).toEqual([{ text: 'a ', isBold: false }, { text: 'b', isBold: true }, { text: ' <c>', isBold: false }]);
});
