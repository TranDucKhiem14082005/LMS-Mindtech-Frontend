import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const me = { 'GET /auth/session': data(USERS.admin) };
const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 1, lessonCount: 1, openedLessonCount: 1 };
const pending = { ...USERS.student, status: 'pending', createdAt: AT, updatedAt: AT };
const sent = (calls, method) => calls.filter((call) => call.method === method);

test('nhật ký: hiện tên đã lưu, lọc theo thao tác và khóa học, có trong menu', async () => {
  const logs = [
    { id: 'n1', action: 'enrollment_granted', actor: { id: null, fullName: 'Admin Cũ' }, course: { id: 'c1', name: 'Robotics' }, lesson: null, target: { id: 's1', fullName: 'Bé An' }, createdAt: AT },
    { id: 'n2', action: 'lesson_closed', actor: { id: 'a', fullName: 'Quản Trị' }, course: null, lesson: { id: 'l1', title: 'Cảm biến' }, target: null, createdAt: AT },
  ];
  const calls = mockApi({ ...me, 'GET /audit-logs': ({ query }) => list(query.get('action') ? [] : logs), 'GET /courses': list([course]) });
  const { user } = renderApp('/admin/audit-logs');
  const rows = await screen.findAllByRole('row');
  expect(rows[1]).toHaveTextContent(/Cấp quyền học sinh.*Bé An.*Robotics.*Admin Cũ/);
  expect(rows[2]).toHaveTextContent(/Khóa bài.*Cảm biến.*Quản Trị/);
  expect(screen.getByRole('link', { name: 'Nhật ký' })).toHaveAttribute('aria-current', 'page');
  await user.selectOptions(screen.getByLabelText('Khóa học'), 'c1');
  await user.selectOptions(screen.getByLabelText('Thao tác'), 'teacher_revoked');
  expect(await screen.findByText('Không có nhật ký phù hợp')).toBeInTheDocument();
  expect(calls.at(-1).query).toMatchObject({ action: 'teacher_revoked', courseId: 'c1', page: '1' });
});

test('nhật ký: rỗng và lỗi có thông báo riêng', async () => {
  let result = apiError(400, 'VALIDATION_ERROR', 'Bộ lọc không hợp lệ.');
  mockApi({ ...me, 'GET /audit-logs': () => result, 'GET /courses': list([]) });
  const { user } = renderApp('/admin/audit-logs');
  expect(await screen.findByText('Bộ lọc không hợp lệ.')).toBeInTheDocument();
  result = list([]);
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Chưa có nhật ký')).toBeInTheDocument();
});

test('bật quyền soạn câu hỏi cho từng giáo viên', async () => {
  let canManageQuestions = false;
  const row = () => ({ teacher: { id: 't1', fullName: 'Cô Hoa', email: null, username: 'cohoa' }, grantedAt: AT, canManageQuestions });
  const calls = mockApi({
    ...me,
    'GET /courses/c1': data(course),
    'GET /courses/c1/teachers': () => data([row()]),
    'PATCH /courses/c1/teachers/t1': ({ body }) => {
      ({ canManageQuestions } = body);
      return data(row());
    },
  });
  const { user } = renderApp('/admin/courses/c1?tab=teachers');
  const box = await screen.findByRole('checkbox', { name: 'Cho phép Cô Hoa soạn câu hỏi' });
  expect(box).not.toBeChecked();
  await user.click(box);
  expect(await screen.findByText('Cô Hoa soạn được câu hỏi của khóa này.')).toBeInTheDocument();
  await waitFor(() => expect(box).toBeChecked());
  await user.click(box);
  await waitFor(() => expect(sent(calls, 'PATCH').map(({ body }) => body)).toEqual([{ canManageQuestions: true }, { canManageQuestions: false }]));
});

const saved = [];
beforeEach(() => {
  saved.length = 0;
  URL.createObjectURL = vi.fn(() => 'blob:csv');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() {
    if (this.download) saved.push(this.download);
  });
});
const csv = { file: '\uFEFFHọ tên\n', headers: { 'Content-Disposition': 'attachment; filename="tien-trinh-RBS.csv"' } };

test('xuất CSV tiến trình giữ bộ lọc, không gửi số trang', async () => {
  const calls = mockApi({ ...me, 'GET /courses/c1': data(course), 'GET /enrollments': list([]), 'GET /courses/c1/students': list([]), 'GET /courses/c1/students/export': csv });
  const { user } = renderApp('/admin/courses/c1?tab=students&q=an&progress=completed&includeRevoked=true&page=2');
  await user.click(await screen.findByRole('button', { name: 'Xuất CSV' }));
  expect(await screen.findByText('Đã tải tệp CSV về máy.')).toBeInTheDocument();
  expect(saved).toEqual(['tien-trinh-RBS.csv']);
  expect(calls.find(({ path }) => path.endsWith('/export')).query).toEqual({ q: 'an', progress: 'completed', includeRevoked: 'true' });
});

test('xuất CSV theo bài lỗi thì báo, không tải tệp', async () => {
  mockApi({ ...me, 'GET /courses/c1': data(course), 'GET /courses/c1/lesson-stats': data({ studentCount: 0, lessons: [] }), 'GET /courses/c1/lesson-stats/export': apiError(500, 'INTERNAL_ERROR', 'Chưa xuất được báo cáo.') });
  const { user } = renderApp('/admin/courses/c1?tab=stats');
  await user.click(await screen.findByRole('button', { name: 'Xuất CSV' }));
  expect(await screen.findByText('Chưa xuất được báo cáo.')).toBeInTheDocument();
  expect(saved).toEqual([]);
});

test('giáo viên không có nút xuất CSV', async () => {
  mockApi({ 'GET /auth/session': data(USERS.teacher), 'GET /courses/c1': data(course), 'GET /courses/c1/students': list([]) });
  renderApp('/teacher/courses/c1?tab=students');
  await screen.findByText('Khóa học chưa có học sinh');
  expect(screen.queryByRole('button', { name: 'Xuất CSV' })).not.toBeInTheDocument();
});

test('tài khoản chờ duyệt: lọc, duyệt và từ chối đều phải xác nhận', async () => {
  let users = [pending, { ...pending, id: 'u2', fullName: 'Bé Bình', username: 'bebinh' }];
  const calls = mockApi({
    ...me,
    'GET /users': () => list(users),
    'PATCH /users/u-student': () => {
      users = [{ ...pending, status: 'active' }, users[1]];
      return data(users[0]);
    },
    'DELETE /users/u2': () => {
      users = [users[0]];
      return { status: 204 };
    },
  });
  const { user } = renderApp('/admin/users');
  await user.selectOptions(await screen.findByLabelText('Trạng thái'), 'Chờ duyệt');
  await waitFor(() => expect(calls.at(-1).query.status).toBe('pending'));
  await user.click(await screen.findByRole('button', { name: 'Duyệt: Bé An' }));
  expect(sent(calls, 'PATCH')).toHaveLength(0);
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Duyệt tài khoản' }));
  expect(await screen.findByText('Đã duyệt tài khoản Bé An.')).toBeInTheDocument();
  expect(sent(calls, 'PATCH')[0].body).toEqual({ status: 'active' });

  await user.click(screen.getByRole('button', { name: 'Từ chối: Bé Bình' }));
  await user.click(within(screen.getByRole('alertdialog', { name: 'Từ chối tài khoản?' })).getByRole('button', { name: 'Từ chối' }));
  expect(await screen.findByText('Đã từ chối và xóa tài khoản Bé Bình.')).toBeInTheDocument();
});

test('trang tài khoản chờ duyệt có nút Duyệt và Từ chối', async () => {
  mockApi({ ...me, 'GET /users/u-student': data(pending), 'GET /enrollments': list([]) });
  renderApp('/admin/users/u-student');
  expect(await screen.findByRole('button', { name: 'Duyệt tài khoản' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Từ chối' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Khóa tài khoản' })).not.toBeInTheDocument();
});
