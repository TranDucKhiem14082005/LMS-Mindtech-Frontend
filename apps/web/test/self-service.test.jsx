import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const guest = { 'GET /auth/session': data(null) };

async function fillRegister(user) {
  await user.type(await screen.findByLabelText(/^Họ và tên học sinh/), 'Bé An');
  await user.type(screen.getByLabelText('Tên tài khoản'), 'bean');
  await user.type(screen.getByLabelText(/^Mật khẩu/), 'matkhau123');
  await user.click(screen.getByRole('button', { name: 'Đăng ký' }));
}

test('đăng ký tài khoản: từ trang đăng nhập, đăng ký xong vào thẳng trang học sinh', async () => {
  const calls = mockApi({
    ...guest,
    'POST /auth/register': data({ received: true }, 201),
    'POST /auth/login': data(USERS.student),
    'GET /courses': list([]),
    'GET /me/enrollments': data([]),
  });
  const { user, router } = renderApp('/login');
  await user.click(await screen.findByRole('link', { name: 'Đăng ký tài khoản' }));
  expect(router.state.location.pathname).toBe('/register');
  await user.click(await screen.findByRole('button', { name: 'Đăng ký' }));
  expect(screen.getByText('Nhập họ và tên.')).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);

  await fillRegister(user);
  expect(await screen.findByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument();
  expect(router.state.location.pathname).toMatch(/^\/student/);
  expect(screen.getByText('Đăng ký tài khoản thành công.')).toBeInTheDocument();
  expect(calls.filter(({ method }) => method === 'POST').map(({ body }) => body)).toEqual([
    { fullName: 'Bé An', username: 'bean', password: 'matkhau123' },
    { identifier: 'bean', password: 'matkhau123' },
  ]);
});

test('đăng ký xong nhưng tự đăng nhập lỗi: sang trang đăng nhập, không báo đăng ký lỗi', async () => {
  mockApi({ ...guest, 'POST /auth/register': data({ received: true }, 201), 'POST /auth/login': apiError(500, 'INTERNAL', 'Lỗi hệ thống.') });
  const { user, router } = renderApp('/register');
  await fillRegister(user);
  expect(await screen.findByRole('heading', { name: 'Đăng nhập' })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/login');
  expect(screen.getByText('Đăng ký tài khoản thành công.')).toBeInTheDocument();
  expect(screen.queryByText('Lỗi hệ thống.')).not.toBeInTheDocument();
});

test('đăng ký trùng tên hoặc gửi quá nhiều thì báo rõ', async () => {
  let result = apiError(409, 'CONFLICT', 'Tên tài khoản đã được dùng.', [{ field: 'username', message: 'Tên tài khoản đã được dùng.' }]);
  mockApi({ ...guest, 'POST /auth/register': () => result });
  const { user } = renderApp('/register');
  await fillRegister(user);
  await waitFor(() => expect(screen.getByLabelText('Tên tài khoản')).toHaveAccessibleDescription(/đã được dùng/));
  result = apiError(429, 'RATE_LIMITED', 'Gửi quá nhiều lần.', undefined, { 'Retry-After': '600' });
  await user.click(screen.getByRole('button', { name: 'Đăng ký' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('khoảng 10 phút');
});

const publicCourse = (id, name) => ({ id, code: id, name, category: null, description: 'Lắp robot', hasThumbnail: true, lessonCount: 8 });

test('học sinh chưa có khóa: gửi yêu cầu, phải chờ cấp quyền', async () => {
  let enrollments = [
    { id: 'e2', status: 'granted', course: { id: 'c2', code: 'c2', name: 'Lập trình' }, createdAt: AT, updatedAt: AT },
    { id: 'e3', status: 'rejected', course: { id: 'c3', code: 'c3', name: 'In 3D' }, createdAt: AT, updatedAt: AT },
  ];
  const calls = mockApi({
    'GET /auth/session': data(USERS.student),
    'GET /courses': list([]),
    'GET /public/courses': list([publicCourse('c1', 'Robotics'), publicCourse('c2', 'Lập trình'), publicCourse('c3', 'In 3D')]),
    'GET /public/courses/c1': data(publicCourse('c1', 'Robotics')),
    'GET /me/enrollments': () => data(enrollments),
    'POST /me/enrollments': ({ body }) => {
      const created = { id: 'e1', status: 'pending', course: { id: body.courseId, code: 'c1', name: 'Robotics' }, createdAt: AT, updatedAt: AT };
      enrollments = [created, ...enrollments];
      return data(created, 201);
    },
  });
  const { user, container } = renderApp('/student/courses');
  const links = await screen.findAllByRole('link', { name: 'Đăng ký khóa học' });
  await user.click(links.at(-1));
  await user.click(await screen.findByRole('button', { name: 'Gửi yêu cầu học khóa Robotics' }));
  expect(await screen.findByText(/Đã gửi yêu cầu học khóa Robotics/)).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'POST').body).toEqual({ courseId: 'c1' });
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Gửi yêu cầu học khóa Robotics' })).not.toBeInTheDocument());
  expect(screen.getAllByText('Chờ trung tâm duyệt')).toHaveLength(2);
  expect(screen.getByRole('link', { name: 'Vào học khóa Lập trình' })).toHaveAttribute('href', '/student/courses/c2');
  expect(screen.getByRole('button', { name: 'Gửi yêu cầu học khóa In 3D' })).toHaveTextContent('Gửi lại yêu cầu');
  expect(container.querySelector('img[src="/api/v1/public/courses/c1/thumbnail"]')).not.toBeNull();

  await user.click(screen.getByRole('button', { name: 'Xem giới thiệu khóa Robotics' }));
  expect(await within(screen.getByRole('dialog', { name: 'Robotics' })).findByText('Lắp robot')).toBeInTheDocument();
});

test('đăng ký đã chuyển khóa thì ghi khóa mới, không ghi đã dừng hoặc đã hủy', async () => {
  const moved = (id, status) => ({ id: `e-${id}`, status, course: { id, code: id, name: `Khóa ${id}` }, class: null, transferredTo: { id: 'c9', code: 'c9', name: 'Lập trình' }, createdAt: AT, updatedAt: AT });
  mockApi({
    'GET /auth/session': data(USERS.student),
    'GET /public/courses': list([publicCourse('c1', 'Khóa c1')]),
    'GET /me/enrollments': data([
      { id: 'e9', status: 'granted', course: { id: 'c9', code: 'c9', name: 'Lập trình' }, class: { name: 'Lớp 2', status: 'active' }, transferredTo: null, createdAt: AT, updatedAt: AT },
      moved('c1', 'revoked'),
      moved('c2', 'cancelled'),
    ]),
  });
  renderApp('/student/courses/register');
  const requests = within(await screen.findByRole('region', { name: 'Yêu cầu của em' }));
  const rows = await requests.findAllByRole('listitem');
  expect(rows[0]).toHaveTextContent(/Lớp 2.*Được vào học/);
  expect(rows[1]).toHaveTextContent('Đã chuyển sang khóa Lập trình');
  expect(rows[2]).toHaveTextContent('Đã chuyển sang khóa Lập trình');
  expect(await screen.findAllByText(/^Đã chuyển sang khóa/)).toHaveLength(3);
  expect(screen.queryByText(/Đã dừng quyền học|Đã hủy/)).not.toBeInTheDocument();
});

test('khóa đã có yêu cầu ở nơi khác: báo lỗi và cập nhật trạng thái', async () => {
  let enrollments = [];
  mockApi({
    'GET /auth/session': data(USERS.student),
    'GET /public/courses': list([publicCourse('c1', 'Robotics')]),
    'GET /me/enrollments': () => data(enrollments),
    'POST /me/enrollments': () => {
      enrollments = [{ id: 'e1', status: 'confirmed', course: { id: 'c1', code: 'c1', name: 'Robotics' }, createdAt: AT, updatedAt: AT }];
      return apiError(409, 'CONFLICT', 'Em đã đăng ký khóa này.');
    },
  });
  const { user } = renderApp('/student/courses/register');
  await user.click(await screen.findByRole('button', { name: 'Gửi yêu cầu học khóa Robotics' }));
  expect(await screen.findByText('Em đã đăng ký khóa này.')).toBeInTheDocument();
  expect(await screen.findAllByText('Đã nhận, chờ cấp quyền')).toHaveLength(2);
});
