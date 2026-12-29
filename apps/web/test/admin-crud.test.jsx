import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const NO_CONTENT = { status: 204 };
const AT = '2026-12-01T03:00:00.000Z';
const me = { 'GET /auth/session': data(USERS.admin) };
const student = { ...USERS.student, phone: '0900000000', createdAt: AT, updatedAt: AT };
const course = { id: 'c1', code: 'RBS', name: 'Robotics Beta', category: 'Robotics', description: 'Lắp robot', status: 'draft', isPublic: false, hasThumbnail: false, studentCount: 0, lessonCount: 3, openedLessonCount: 1, createdAt: AT, updatedAt: AT };
const enrollment = { id: 'e1', status: 'pending', student, course, grantedAt: null, revokedAt: null, createdAt: AT };
const request = { id: 'r1', parentName: 'Chị Lan', studentName: 'Bé An', phone: '0900 000 000', email: 'lan@example.com', message: 'Tư vấn giúp', course: { id: 'c1', code: 'RBS', name: 'Robotics Beta' }, status: 'new', note: '', createdAt: AT };

const button = (name, scope = screen) => scope.getByRole('button', { name });
const sent = (calls, method) => calls.filter((call) => call.method === method);
const openMenu = async (user, name) => user.click(await screen.findByRole('button', { name: new RegExp(`^Thao tác( khác)?: ${name}`) }));
const choose = async (user, name, action) => {
  await openMenu(user, name);
  await user.click(screen.getByRole('menuitem', { name: action }));
};
const confirm = (name) => button(name, within(screen.getByRole('alertdialog')));

test('tài khoản: xem trong popup, sửa, xóa có xác nhận', async () => {
  let users = [USERS.admin, student];
  const calls = mockApi({
    ...me,
    'GET /users': () => list(users),
    'GET /users/u-student': data(student),
    'GET /enrollments': list([]),
    'DELETE /users/u-student': () => {
      users = [USERS.admin];
      return NO_CONTENT;
    },
  });
  const { user, router } = renderApp('/admin/users');
  await choose(user, 'Bé An', 'Xem nhanh');
  const view = within(screen.getByRole('dialog', { name: 'Bé An' }));
  expect(view.getByText('0900000000')).toBeInTheDocument();
  expect(view.getByRole('link', { name: 'Sửa' })).toHaveAttribute('href', expect.stringContaining('/admin/users/u-student'));
  await user.click(view.getAllByRole('button', { name: 'Đóng' })[0]);

  await openMenu(user, 'Quản Trị');
  expect(screen.getByRole('menuitem', { name: 'Xóa tài khoản' })).toBeDisabled();
  await user.keyboard('{Escape}');
  expect(screen.getAllByRole('link', { name: /Bé An/ })).toHaveLength(1);
  await choose(user, 'Bé An', 'Xóa tài khoản');
  expect(sent(calls, 'DELETE')).toHaveLength(0);
  await user.click(confirm('Xóa tài khoản'));
  expect(await screen.findByText('Đã xóa tài khoản Bé An.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Sửa: Bé An' })).not.toBeInTheDocument());

  await user.click(button('Sửa: Quản Trị'));
  expect(router.state.location.pathname).toBe('/admin/users/u-admin');
});

test('xóa tài khoản đã có dữ liệu: lỗi hiện trong hộp xác nhận', async () => {
  mockApi({ ...me, 'GET /users': list([student]), 'DELETE /users/u-student': apiError(409, 'IN_USE', 'Hãy khóa tài khoản này.') });
  const { user } = renderApp('/admin/users');
  await choose(user, 'Bé An', 'Xóa tài khoản');
  await user.click(confirm('Xóa tài khoản'));
  expect(await within(screen.getByRole('alertdialog')).findByText('Hãy khóa tài khoản này.')).toBeInTheDocument();
});

test('xóa dòng cuối của trang thì lùi về trang trước', async () => {
  mockApi({ ...me, 'GET /users': list([student]), 'DELETE /users/u-student': NO_CONTENT });
  const { user, router } = renderApp('/admin/users?page=2');
  await choose(user, 'Bé An', 'Xóa tài khoản');
  await user.click(confirm('Xóa tài khoản'));
  await waitFor(() => expect(router.state.location.search).toBe('?page=1'));
});

test('trang tài khoản: xóa ảnh, xóa xong về danh sách và không tải lại tài khoản đã xóa', async () => {
  let current = { ...student, hasAvatar: true };
  const calls = mockApi({
    ...me,
    'GET /users': list([]),
    'GET /users/u-student': () => data(current),
    'GET /enrollments': list([]),
    'DELETE /users/u-student/avatar': () => {
      current = { ...current, hasAvatar: false };
      return NO_CONTENT;
    },
    'DELETE /users/u-student': NO_CONTENT,
  });
  const { user, router } = renderApp('/admin/users/u-student');
  await user.click(await screen.findByRole('button', { name: 'Xóa ảnh' }));
  await user.click(confirm('Xóa ảnh'));
  expect(await screen.findByText('Đã xóa ảnh đại diện.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Xóa ảnh' })).not.toBeInTheDocument());

  const reads = () => calls.filter(({ method, path }) => method === 'GET' && path === '/users/u-student').length;
  const before = reads();
  await user.click(button('Xóa tài khoản'));
  await user.click(confirm('Xóa tài khoản'));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/users'));
  await screen.findByText('Không có tài khoản phù hợp');
  expect(reads()).toBe(before);
});

test('không có nút xóa trên trang tài khoản của chính mình', async () => {
  mockApi({ ...me, 'GET /users/u-admin': data({ ...USERS.admin, createdAt: AT, updatedAt: AT }) });
  renderApp('/admin/users/u-admin');
  await screen.findByRole('button', { name: 'Đặt lại mật khẩu' });
  expect(screen.queryByRole('button', { name: 'Xóa tài khoản' })).not.toBeInTheDocument();
});

test('khóa học: xem, sửa và báo rõ khi không xóa được', async () => {
  mockApi({
    ...me,
    'GET /courses': list([course]),
    'GET /courses/c1': data(course),
    'GET /programs': data([]),
    'DELETE /courses/c1': apiError(409, 'IN_USE', 'Khóa học đang được dùng.'),
  });
  const { user, router } = renderApp('/admin/courses');
  await choose(user, 'Robotics Beta', 'Xem nhanh');
  const view = within(screen.getByRole('dialog', { name: 'Robotics Beta' }));
  expect(view.getByText('Lắp robot')).toBeInTheDocument();
  await user.click(view.getAllByRole('button', { name: 'Đóng' })[0]);

  await choose(user, 'Robotics Beta', 'Xóa khóa học');
  const dialog = within(screen.getByRole('alertdialog'));
  expect(dialog.getByText(/đã có đăng ký thì không xóa được.*ngừng hoạt động/)).toBeInTheDocument();
  await user.click(button('Xóa khóa học', dialog));
  expect(await dialog.findByText('Khóa học đang được dùng.')).toBeInTheDocument();
  await user.click(button('Hủy', dialog));

  await choose(user, 'Robotics Beta', 'Sửa thông tin');
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/courses/c1/edit'));
});

test('trang khóa học: xóa xong về danh sách, không gọi lại khóa đã xóa', async () => {
  const calls = mockApi({ ...me, 'GET /courses': list([]), 'GET /courses/c1': data(course), 'GET /courses/c1/classes': data([]), 'GET /courses/c1/students': list([]), 'GET /programs': data([]), 'DELETE /courses/c1': NO_CONTENT });
  const { user, router } = renderApp('/admin/courses/c1');
  await choose(user, 'Robotics Beta', 'Xóa khóa học');
  await user.click(confirm('Xóa khóa học'));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/courses'));
  expect(await screen.findByText('Đã xóa khóa học Robotics Beta.')).toBeInTheDocument();
  await screen.findByText('Chưa có khóa học');
  expect(calls.filter(({ method, path }) => method === 'GET' && path === '/courses/c1')).toHaveLength(1);
});

test('trang sửa khóa học: xóa ảnh', async () => {
  let current = { ...course, hasThumbnail: true };
  mockApi({
    ...me,
    'GET /courses': list([course]),
    'GET /courses/c1': () => data(current),
    'GET /programs': data([]),
    'DELETE /courses/c1/thumbnail': () => {
      current = course;
      return NO_CONTENT;
    },
  });
  const { user } = renderApp('/admin/courses/c1/edit');
  await user.click(await screen.findByRole('button', { name: 'Xóa ảnh' }));
  await user.click(confirm('Xóa ảnh'));
  expect(await screen.findByText('Đã xóa ảnh khóa học.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Xóa ảnh' })).not.toBeInTheDocument());
});

test('đăng ký: xem chi tiết, chỉ xóa được khi chưa từng cấp quyền', async () => {
  const other = { ...enrollment, id: 'e2', status: 'revoked', student: { ...student, id: 's2', fullName: 'Bé Bình' }, grantedAt: AT, revokedAt: AT };
  let rows = [enrollment, other];
  const calls = mockApi({
    ...me,
    'GET /enrollments': () => list(rows),
    'GET /courses': list([]),
    'DELETE /enrollments/e1': () => {
      rows = [other];
      return NO_CONTENT;
    },
  });
  const { user } = renderApp('/admin/enrollments');
  await choose(user, 'Bé Bình', 'Xem đăng ký');
  const view = within(screen.getByRole('dialog', { name: 'Chi tiết đăng ký' }));
  expect(view.getByText('Thu hồi lúc')).toBeInTheDocument();
  await user.click(view.getAllByRole('button', { name: 'Đóng' })[0]);

  await openMenu(user, 'Bé Bình');
  expect(screen.queryByRole('menuitem', { name: 'Xóa đăng ký' })).not.toBeInTheDocument();
  await user.keyboard('{Escape}');
  await choose(user, 'Bé An', 'Xóa đăng ký');
  await user.click(confirm('Xóa đăng ký'));
  expect(await screen.findByText('Đã xóa đăng ký của Bé An.')).toBeInTheDocument();
  expect(sent(calls, 'DELETE')).toHaveLength(1);
});

test('học thử: thêm, kiểm tra trước khi gửi và bỏ ô trống', async () => {
  const calls = mockApi({ ...me, 'GET /consultation-requests': list([]), 'GET /courses': list([course]), 'POST /consultation-requests': data(request, 201) });
  const { user } = renderApp('/admin/consultations');
  await user.click(await screen.findByRole('button', { name: 'Thêm đăng ký' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Thêm đăng ký học thử' }));
  await user.type(dialog.getByLabelText(/^Tên phụ huynh/), 'Chị Lan');
  await user.type(dialog.getByLabelText(/^Số điện thoại/), '12');
  await user.click(button('Thêm đăng ký', dialog));
  expect(dialog.getByText('Nhập tên học sinh.')).toBeInTheDocument();
  expect(dialog.getByText('Số điện thoại không hợp lệ.')).toBeInTheDocument();
  expect(sent(calls, 'POST')).toHaveLength(0);

  await user.type(dialog.getByLabelText(/^Tên học sinh/), 'Bé An');
  await user.clear(dialog.getByLabelText(/^Số điện thoại/));
  await user.type(dialog.getByLabelText(/^Số điện thoại/), '0900000000');
  await user.selectOptions(dialog.getByLabelText('Khóa quan tâm'), 'c1');
  await user.click(button('Thêm đăng ký', dialog));
  expect(await screen.findByText('Đã thêm đăng ký học thử của Chị Lan.')).toBeInTheDocument();
  expect(sent(calls, 'POST')[0].body).toEqual({ parentName: 'Chị Lan', studentName: 'Bé An', phone: '0900000000', courseId: 'c1' });
});

test('học thử: sửa chỉ gửi trường đã đổi, xóa có xác nhận', async () => {
  const calls = mockApi({
    ...me,
    'GET /consultation-requests': list([request]),
    'GET /courses': list([]),
    'PATCH /consultation-requests/r1': data({ ...request, email: null, course: null }),
    'DELETE /consultation-requests/r1': NO_CONTENT,
  });
  const { user } = renderApp('/admin/consultations');
  await choose(user, 'Chị Lan', 'Sửa thông tin');
  const dialog = within(screen.getByRole('dialog', { name: 'Sửa đăng ký học thử' }));
  expect(dialog.getByLabelText('Khóa quan tâm')).toHaveDisplayValue('Robotics Beta');
  expect(button('Lưu thay đổi', dialog)).toBeDisabled();
  await user.clear(dialog.getByLabelText('Email'));
  await user.selectOptions(dialog.getByLabelText('Khóa quan tâm'), '');
  await user.click(button('Lưu thay đổi', dialog));
  expect(await screen.findByText('Đã lưu đăng ký học thử của Chị Lan.')).toBeInTheDocument();
  expect(sent(calls, 'PATCH')[0].body).toEqual({ email: null, courseId: null });

  await choose(user, 'Chị Lan', 'Xóa đăng ký');
  await user.click(confirm('Xóa đăng ký'));
  expect(await screen.findByText('Đã xóa đăng ký học thử của Chị Lan.')).toBeInTheDocument();
  expect(sent(calls, 'DELETE')).toHaveLength(1);
});
