import { afterEach, expect, test, vi } from 'vitest';
import { createPublicApi } from '../lib/create-public-api.js';
import { listHref, readListParams } from '../lib/list-params.js';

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
  expect(readListParams({ page: '-3', q: ['  a ', 'b'] })).toEqual({ page: 1, q: 'a' });
  expect(readListParams({ page: '2' })).toEqual({ page: 2, q: '' });
  expect(listHref({ page: 2, q: 'a b' })).toBe('/khoa-hoc?q=a+b&page=2');
  expect(listHref({ page: 1, q: '' })).toBe('/khoa-hoc');
});
