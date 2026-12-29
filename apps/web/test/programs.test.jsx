import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { listAll } from '../src/features/courses/api/list-all.js';
import { gradeOptions, groupCourses, matchesCourse } from '../src/features/courses/course-groups.js';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const me = { 'GET /auth/session': data(USERS.admin) };
const program = (id, name, courseCount) => ({ id, name, description: '', position: 1, courseCount });
const course = (id, name, programId, extra) => ({
  id,
  code: id.toUpperCase(),
  name,
  programId,
  level: 'basic',
  gradeFrom: 4,
  gradeTo: null,
  previous: null,
  previousId: null,
  status: 'active',
  isPublic: false,
  hasThumbnail: false,
  lessonCount: 0,
  studentCount: 0,
  classCount: 0,
  classesWithoutTeacher: 0,
  activeClassCount: 0,
  unassignedCount: 0,
  ...extra,
});
const PROGRAMS = [program('p1', 'Lập trình', 3), program('p2', 'Robotics', 1), program('p3', 'Đồ họa', 0)];
const COURSES = [
  course('c1', 'Scratch Cơ bản', 'p1'),
  course('c2', 'Scratch Nâng cao', 'p1', { level: 'advanced', gradeFrom: 5, previousId: 'c1', previous: { id: 'c1', code: 'C1', name: 'Scratch Cơ bản' } }),
  course('c3', 'Lập trình C++', 'p1', { gradeFrom: 8, gradeTo: 9, status: 'draft' }),
  course('c4', 'Robotics Beta', 'p2', { activeClassCount: 1, studentCount: 4, unassignedCount: 2 }),
  course('c5', 'Khóa lẻ', null, { gradeFrom: null }),
];

const catalog = (extra) => mockApi({ ...me, 'GET /courses': list(COURSES), 'GET /programs': data(PROGRAMS), ...extra });
const group = (name) => screen.queryByRole('region', { name: new RegExp(`^${name}`) });
const namesIn = (region) => within(region).queryAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent);
const puts = (calls) => calls.filter(({ method }) => method === 'PUT');

test('khóa học nhóm theo chương trình, đúng thứ tự học, khóa lẻ ở cuối', async () => {
  const calls = catalog();
  renderApp('/admin/courses');
  await screen.findByRole('link', { name: 'Scratch Cơ bản' });
  expect(calls.find(({ path }) => path === '/courses').query).toEqual({ sort: 'program', page: '1', pageSize: '100' });
  expect(screen.getAllByRole('region').map((region) => region.querySelector('h2').textContent)).toEqual(['Lập trình3 khóa', 'Robotics1 khóa', 'Đồ họa0 khóa', 'Chưa xếp chương trình1 khóa']);
  expect(namesIn(group('Lập trình'))).toEqual(['Scratch Cơ bản', 'Scratch Nâng cao', 'Lập trình C++']);
  const row = within(group('Lập trình')).getByText('Scratch Nâng cao').closest('li');
  expect(row).toHaveTextContent(/2.*Từ lớp 5.*Học sau: Scratch Cơ bản.*Nâng cao.*Đang hoạt động/);
  expect(screen.getByRole('link', { name: 'Robotics Beta' }).closest('li')).toHaveTextContent(/1 lớp đang học4 học sinh0 bài2 học sinh chưa xếp lớp/);
  expect(screen.getByText('Chương trình này chưa có khóa học.')).toBeInTheDocument();
});

test('chọn nhanh chương trình, tìm không dấu, lọc khối lớp', async () => {
  catalog();
  const { user, router } = renderApp('/admin/courses?grade=9');
  await screen.findByRole('link', { name: 'Lập trình C++' });
  expect(screen.queryByRole('link', { name: 'Khóa lẻ' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Đổi thứ tự' })).toBeDisabled();
  await user.selectOptions(screen.getByLabelText('Khối lớp'), '');
  await user.click(screen.getByRole('button', { name: 'Robotics 1' }));
  expect(router.state.location.search).toBe('?programId=p2');
  expect(group('Lập trình')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Tất cả 5' }));
  await user.type(screen.getByLabelText('Tìm kiếm'), 'lap trinh');
  await waitFor(() => expect(screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent)).toEqual(['Lập trình C++']));
  await user.type(screen.getByLabelText('Tìm kiếm'), ' zzz');
  expect(await screen.findByText('Không có khóa học phù hợp')).toBeInTheDocument();
});

test('lọc khóa có việc cần xử lý, chỉ hiện việc đang có', async () => {
  const needy = course('c6', 'Robotics Alpha', 'p2', { gradeFrom: null, gradeTo: 5, classesWithoutTeacher: 1 });
  mockApi({ ...me, 'GET /courses': list([...COURSES, needy]), 'GET /programs': data(PROGRAMS) });
  const { user } = renderApp('/admin/courses?needs=teacher');
  expect((await screen.findByRole('link', { name: 'Robotics Alpha' })).closest('li')).toHaveTextContent('1 lớp chưa có giáo viên');
  expect(screen.queryByRole('link', { name: 'Robotics Beta' })).not.toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Cần xử lý'), 'class');
  expect(screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent)).toEqual(['Robotics Beta']);
  await user.selectOptions(screen.getByLabelText('Cần xử lý'), '');
  await user.selectOptions(screen.getByLabelText('Khối lớp'), '4');
  expect(screen.getByRole('link', { name: 'Robotics Alpha' })).toBeInTheDocument();
});

test('đổi thứ tự khóa trong chương trình: gửi đủ khóa, lỗi thì về như cũ', async () => {
  const calls = catalog({ 'PUT /programs/p1/courses/order': apiError(409, 'CONFLICT', 'Danh sách vừa thay đổi.') });
  const { user } = renderApp('/admin/courses');
  await user.click(await screen.findByRole('button', { name: 'Đổi thứ tự' }));
  await user.click(screen.getByRole('button', { name: 'Chuyển "Scratch Cơ bản" xuống' }));
  await waitFor(() => expect(puts(calls).map(({ body }) => body)).toEqual([{ courseIds: ['c2', 'c1', 'c3'] }]));
  expect(await screen.findByText('Danh sách vừa thay đổi.')).toBeInTheDocument();
  expect(namesIn(group('Lập trình'))[0]).toBe('Scratch Cơ bản');
  expect(screen.queryByRole('button', { name: 'Chuyển "Khóa lẻ" lên' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Xong' }));
  expect(screen.queryByRole('button', { name: /^Chuyển/ })).not.toBeInTheDocument();
});

test('quản lý chương trình: thêm, đổi thứ tự, chỉ xóa được chương trình trống', async () => {
  const calls = catalog({
    'POST /programs': ({ body }) => (body.name === 'Lập trình' ? apiError(409, 'CONFLICT', 'Tên chương trình đã có.') : data(program('p4', body.name, 0), 201)),
    'PUT /programs/order': data(PROGRAMS),
    'DELETE /programs/p3': { status: 204 },
  });
  const { user } = renderApp('/admin/courses');
  await user.click(await screen.findByRole('button', { name: 'Quản lý chương trình' }));
  const manager = within(screen.getByRole('dialog', { name: 'Chương trình học' }));
  expect(manager.getByRole('button', { name: 'Xóa chương trình: Lập trình' })).toBeDisabled();

  await user.click(manager.getByRole('button', { name: 'Thêm chương trình' }));
  const form = within(screen.getByRole('dialog', { name: 'Thêm chương trình' }));
  await user.click(form.getByRole('button', { name: 'Thêm chương trình' }));
  expect(form.getByText('Nhập tên chương trình.')).toBeInTheDocument();
  await user.type(form.getByLabelText(/^Tên chương trình/), 'Lập trình');
  await user.click(form.getByRole('button', { name: 'Thêm chương trình' }));
  expect(await form.findByText('Tên chương trình đã có.')).toBeInTheDocument();
  await user.type(form.getByLabelText(/^Tên chương trình/), ' game');
  await user.click(form.getByRole('button', { name: 'Thêm chương trình' }));
  expect(await screen.findByText('Đã thêm chương trình Lập trình game.')).toBeInTheDocument();

  await user.click(manager.getByRole('button', { name: 'Chuyển "Robotics" lên' }));
  await waitFor(() => expect(puts(calls).map(({ body }) => body)).toEqual([{ programIds: ['p2', 'p1', 'p3'] }]));
  await user.click(manager.getByRole('button', { name: 'Xóa chương trình: Đồ họa' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa chương trình' }));
  expect(await screen.findByText('Đã xóa chương trình Đồ họa.')).toBeInTheDocument();
});

test('tạo khóa: điền sẵn chương trình, kiểm tra khối lớp, gửi đúng kiểu', async () => {
  const calls = catalog({ 'POST /courses': apiError(400, 'VALIDATION_ERROR', 'Sai.', [{ field: 'previousId', message: 'Khóa học trước không tồn tại.' }]) });
  const { user } = renderApp('/admin/courses/new?programId=p1');
  await waitFor(() => expect(screen.getByLabelText('Chương trình')).toHaveDisplayValue('Lập trình'));
  await user.type(screen.getByLabelText(/^Tên khóa học/), 'Python');
  await user.type(screen.getByLabelText(/^Mã khóa học/), 'PY');
  await user.selectOptions(screen.getByLabelText('Trình độ'), 'intermediate');
  await user.selectOptions(screen.getByLabelText('Từ khối lớp'), '7');
  await user.selectOptions(screen.getByLabelText('Đến khối lớp'), '6');
  await user.selectOptions(screen.getByLabelText('Khóa nên học trước'), 'c1');
  await user.click(screen.getByRole('button', { name: 'Tạo khóa học' }));
  expect(screen.getByText('Lớp kết thúc phải bằng hoặc lớn hơn lớp bắt đầu.')).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Đến khối lớp'), '');
  await user.click(screen.getByRole('button', { name: 'Tạo khóa học' }));
  expect(await screen.findByText('Khóa học trước không tồn tại.')).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'POST').body).toMatchObject({ programId: 'p1', level: 'intermediate', gradeFrom: 7, gradeTo: null, previousId: 'c1', status: 'draft' });
});

test('sửa khóa: chỉ gửi trường đã đổi, bỏ chọn thì gửi null, không chọn chính nó làm khóa trước', async () => {
  const calls = catalog({ 'GET /courses/c2': data(COURSES[1]), 'PATCH /courses/c2': data({ ...COURSES[1], previousId: null, previous: null }) });
  const { user } = renderApp('/admin/courses/c2/edit');
  const previous = await screen.findByLabelText('Khóa nên học trước');
  await waitFor(() => expect(previous).toHaveDisplayValue('Scratch Cơ bản'));
  expect(within(previous).queryByRole('option', { name: 'Scratch Nâng cao' })).not.toBeInTheDocument();
  await user.selectOptions(previous, '');
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText('Đã lưu khóa học.')).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PATCH').body).toEqual({ previousId: null });
});

test('tải đủ khi có hơn 100 khóa', async () => {
  const all = Array.from({ length: 230 }, (_, index) => index);
  const fetchPage = async ({ page, pageSize }) => ({ data: all.slice((page - 1) * pageSize, page * pageSize), meta: { page, pageSize, total: all.length } });
  expect(await listAll(fetchPage, {})).toEqual(all);
});

test('quy tắc lọc và nhóm khóa', () => {
  const filter = { q: '', status: '', grade: '' };
  expect(matchesCourse(COURSES[0], { ...filter, grade: '9' })).toBe(true);
  expect(matchesCourse(COURSES[2], { ...filter, grade: '7' })).toBe(false);
  expect(matchesCourse(COURSES[4], { ...filter, grade: '4' })).toBe(false);
  expect(gradeOptions(COURSES).map(([value]) => value)).toEqual(['4', '5', '6', '7', '8', '9']);
  expect(gradeOptions([])).toEqual([]);
  expect(groupCourses([], COURSES)).toHaveLength(1);
});
