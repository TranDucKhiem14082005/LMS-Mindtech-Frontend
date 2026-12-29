import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const SETTINGS = { theme: 'light', textSize: 'normal', reduceMotion: false, mutedNotifications: [] };
const student = { ...USERS.student, settings: SETTINGS };
const session = { 'GET /auth/session': data(student) };
const root = document.documentElement;

const opened = {
  id: 'n1',
  type: 'lesson_opened',
  course: { id: 'c1', name: 'Robot cơ bản' },
  lesson: { id: 'l1', title: 'Lắp khung' },
  actor: null,
  readAt: null,
  createdAt: '2026-12-29T03:00:00.000Z',
};
const granted = { ...opened, id: 'n2', type: 'course_granted', lesson: null, readAt: '2026-12-29T04:00:00.000Z' };

afterEach(() => {
  localStorage.clear();
  root.dataset.theme = 'light';
});

test('sửa hồ sơ chỉ gửi trường đã đổi và cập nhật tên trên thanh đầu trang', async () => {
  let current = student;
  const calls = mockApi({
    'GET /auth/session': () => data(current),
    'PATCH /me': ({ body }) => data((current = { ...current, ...body })),
  });
  const { user } = renderApp('/student/profile');
  const name = await screen.findByLabelText(/Họ và tên/);
  expect(screen.getByRole('button', { name: 'Lưu hồ sơ' })).toBeDisabled();
  await user.clear(name);
  await user.type(name, 'Bé Bình');
  await user.click(screen.getByRole('button', { name: 'Lưu hồ sơ' }));
  expect(await screen.findByText('Đã lưu hồ sơ.')).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PATCH').body).toEqual({ fullName: 'Bé Bình' });
  await waitFor(() => expect(screen.getByRole('link', { name: 'Hồ sơ của tôi' })).toHaveTextContent('Bé Bình'));
});

test('xóa ảnh đại diện phải xác nhận', async () => {
  let hasAvatar = true;
  const calls = mockApi({
    'GET /auth/session': () => data({ ...student, hasAvatar }),
    'DELETE /me/avatar': () => {
      hasAvatar = false;
      return { status: 204 };
    },
  });
  const { user } = renderApp('/student/profile');
  await user.click(await screen.findByRole('button', { name: 'Xóa ảnh' }));
  const dialog = await screen.findByRole('alertdialog', { name: 'Xóa ảnh đại diện?' });
  expect(calls.some(({ method }) => method === 'DELETE')).toBe(false);
  await user.click(within(dialog).getByRole('button', { name: 'Xóa ảnh' }));
  expect(await screen.findByText('Đã xóa ảnh đại diện.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Xóa ảnh' })).not.toBeInTheDocument());
});

test('đổi mật khẩu: kiểm tra nhập lại, rồi hiện lỗi mật khẩu hiện tại ngay dưới ô', async () => {
  const message = 'Mật khẩu hiện tại không đúng.';
  const calls = mockApi({
    ...session,
    'POST /me/change-password': apiError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', [{ field: 'currentPassword', message }]),
  });
  const { user } = renderApp('/student/settings');
  await user.click(await screen.findByRole('button', { name: 'Đổi mật khẩu' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Đổi mật khẩu' }));
  await user.type(dialog.getByLabelText(/Mật khẩu hiện tại/), 'saimatkhau');
  await user.type(dialog.getByLabelText(/^Mật khẩu mới/), 'matkhaumoi');
  await user.type(dialog.getByLabelText(/Nhập lại mật khẩu mới/), 'khacnhau');
  await user.click(dialog.getByRole('button', { name: 'Đổi mật khẩu' }));
  expect(await dialog.findByText('Hai lần nhập mật khẩu mới chưa giống nhau.')).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);

  await user.clear(dialog.getByLabelText(/Nhập lại mật khẩu mới/));
  await user.type(dialog.getByLabelText(/Nhập lại mật khẩu mới/), 'matkhaumoi');
  await user.click(dialog.getByRole('button', { name: 'Đổi mật khẩu' }));
  expect(await dialog.findByText(message)).toBeInTheDocument();
  expect(calls.at(-1).body).toEqual({ currentPassword: 'saimatkhau', newPassword: 'matkhaumoi' });
});

test('đổi giao diện áp dụng ngay và lưu lại', async () => {
  const calls = mockApi({ ...session, 'PATCH /me/settings': ({ body }) => data({ ...SETTINGS, ...body }) });
  const { user } = renderApp('/student/settings');
  await user.click(await screen.findByRole('radio', { name: 'Tối' }));
  expect(root.dataset.theme).toBe('dark');
  expect(await screen.findByText('Đã lưu cài đặt.')).toBeInTheDocument();
  expect(calls.at(-1).body).toEqual({ theme: 'dark' });
  expect(JSON.parse(localStorage.getItem('lms-appearance')).theme).toBe('dark');
});

test('lưu cài đặt lỗi thì trở về giao diện cũ', async () => {
  mockApi({ ...session, 'PATCH /me/settings': apiError(500, 'INTERNAL_ERROR', 'Hệ thống gặp lỗi.') });
  const { user } = renderApp('/student/settings');
  await user.click(await screen.findByRole('radio', { name: 'Tối' }));
  await waitFor(() => expect(root.dataset.theme).toBe('light'));
  expect(screen.getByRole('radio', { name: 'Sáng' })).toBeChecked();
});

test('tắt một loại thông báo', async () => {
  const calls = mockApi({ ...session, 'PATCH /me/settings': ({ body }) => data({ ...SETTINGS, ...body }) });
  const { user } = renderApp('/student/settings');
  await user.click(await screen.findByRole('checkbox', { name: 'Khi giáo viên mở bài học' }));
  await waitFor(() => expect(calls.at(-1).body).toEqual({ mutedNotifications: ['lesson_opened'] }));
});

test('chuông hiện số chưa đọc, bấm thông báo thì đánh dấu đã đọc và mở bài', async () => {
  const calls = mockApi({
    ...session,
    'GET /courses': list([]),
    'GET /notifications/unread-count': data({ count: 1 }),
    'GET /notifications': list([opened, granted]),
    'POST /notifications/n1/read': data({ ...opened, readAt: opened.createdAt }),
    'GET /lessons/l1': apiError(403, 'LESSON_NOT_OPEN', 'Bài chưa mở.'),
  });
  const { user, router } = renderApp('/student/courses');
  await user.click(await screen.findByRole('button', { name: 'Thông báo, 1 chưa đọc' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Thông báo' }));
  await user.click(await dialog.findByRole('link', { name: /Bài học mới đã mở/ }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/student/lessons/l1'));
  await waitFor(() => expect(calls.some(({ path }) => path === '/notifications/n1/read')).toBe(true));
});

test('trang thông báo: lọc chưa đọc, xóa một mục, xóa mục đã đọc', async () => {
  let items = [opened, granted];
  const calls = mockApi({
    ...session,
    'GET /notifications': ({ query }) => list(query.get('unread') ? items.filter(({ readAt }) => !readAt) : items),
    'DELETE /notifications/n1': () => {
      items = [granted];
      return { status: 204 };
    },
    'DELETE /notifications/read': () => {
      items = [];
      return { status: 204 };
    },
  });
  const { user } = renderApp('/student/notifications');
  expect(await screen.findByText('Em được vào khóa học mới')).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Hiển thị'), 'Chưa đọc');
  await waitFor(() => expect(calls.at(-1).query.unread).toBe('true'));
  await user.selectOptions(screen.getByLabelText('Hiển thị'), 'Tất cả');
  await user.click(await screen.findByRole('button', { name: /Xóa thông báo: Bài học mới đã mở/ }));
  expect(await screen.findByText('Đã xóa thông báo.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Xóa thông báo đã đọc' }));
  await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Xóa' }));
  expect(await screen.findByText('Chưa có thông báo')).toBeInTheDocument();
});
