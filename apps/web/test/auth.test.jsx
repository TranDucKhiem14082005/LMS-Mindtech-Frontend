import { screen, waitFor } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { destinationAfterLogin } from '../src/utils/role-paths.js';
import { safeInternalPath } from '../src/utils/safe-path.js';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const unauthenticated = apiError(401, 'UNAUTHENTICATED', 'Phiên đăng nhập đã hết hạn.');
const studentDashboard = data({ role: 'student', courses: [], recentAttempts: [] });

async function fillLogin(user) {
  await user.type(await screen.findByLabelText('Email hoặc tên tài khoản'), 'bean');
  await user.type(screen.getByLabelText('Mật khẩu'), 'matkhau123');
  await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
}

test('đăng nhập xong về trang chính của vai trò', async () => {
  const calls = mockApi({ 'GET /auth/session': data(null), 'POST /auth/login': data(USERS.student), 'GET /dashboard': studentDashboard });
  const { user, router } = renderApp('/');
  await fillLogin(user);
  expect(await screen.findByRole('heading', { name: 'Chào Bé An!' })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/student');
  expect(calls.find(({ path }) => path === '/auth/login').body).toEqual({ identifier: 'bean', password: 'matkhau123' });
});

test('giữ đường dẫn định vào, trừ khi thuộc vai trò khác', async () => {
  mockApi({ 'GET /auth/session': data(null), 'POST /auth/login': data(USERS.student), 'GET /courses': list([]) });
  const { user, router } = renderApp('/student/courses');
  await fillLogin(user);
  await screen.findByText('Em chưa có khóa học nào');
  expect(router.state.location.pathname).toBe('/student/courses');
  expect(destinationAfterLogin('student', '/admin/users')).toBe('/student');
  expect(destinationAfterLogin('student', '/students')).toBe('/student');
});

test('sai mật khẩu hiện thông báo của API và ở lại trang đăng nhập', async () => {
  mockApi({ 'GET /auth/session': data(null), 'POST /auth/login': apiError(401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không đúng.') });
  const { user, router } = renderApp('/login');
  await fillLogin(user);
  expect(await screen.findByRole('alert')).toHaveTextContent('Tài khoản hoặc mật khẩu không đúng.');
  expect(router.state.location.pathname).toBe('/login');
});

test('thử sai quá nhiều hiện thời gian chờ', async () => {
  mockApi({ 'GET /auth/session': data(null), 'POST /auth/login': apiError(429, 'RATE_LIMITED', 'Đăng nhập sai quá nhiều lần.', undefined, { 'Retry-After': '600' }) });
  const { user } = renderApp('/login');
  await fillLogin(user);
  expect(await screen.findByRole('alert')).toHaveTextContent('khoảng 10 phút');
});

test('link về trang giới thiệu trỏ đúng ứng dụng landing khi dev', async () => {
  mockApi({ 'GET /auth/session': data(null) });
  renderApp('/login');
  expect(await screen.findByRole('link', { name: 'Về trang giới thiệu' })).toHaveAttribute('href', 'http://localhost:3000/');
});

describe('chặn theo vai trò', () => {
  test.each([
    ['student', '/admin/users'],
    ['student', '/teacher'],
    ['teacher', '/admin/enrollments'],
    ['admin', '/student'],
  ])('%s không vào được %s', async (role, path) => {
    const calls = mockApi({ 'GET /auth/session': data(USERS[role]) });
    renderApp(path);
    expect(await screen.findByText('Bạn không có quyền vào trang này')).toBeInTheDocument();
    expect(calls.map((call) => call.path)).toEqual(['/auth/session']);
  });
});

test('401 giữa chừng xóa phiên và về trang đăng nhập', async () => {
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /dashboard': unauthenticated });
  const { router } = renderApp('/student');
  expect(await screen.findByText(/Phiên đăng nhập đã hết hạn. Vui lòng/)).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/login');
  expect(screen.queryByText('Bé An')).not.toBeInTheDocument();
});

test('đăng xuất không giữ lại đường dẫn cũ', async () => {
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /dashboard': studentDashboard, 'POST /auth/logout': { status: 204 } });
  const { user, router } = renderApp('/student');
  await user.click(await screen.findByRole('button', { name: 'Đăng xuất' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
  expect(router.state.location.state).toBeNull();
  expect(screen.queryByText(/hết hạn/)).not.toBeInTheDocument();
});

test('mất kết nối khi mở app thì cho thử lại, không coi là chưa đăng nhập', async () => {
  mockApi({ 'GET /auth/session': apiError(503, 'UNAVAILABLE', 'Hệ thống đang bận.') });
  renderApp('/student');
  expect(await screen.findByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
});

test('chỉ nhận đường dẫn nội bộ', () => {
  expect(safeInternalPath('/student/courses?page=2')).toBe('/student/courses?page=2');
  for (const value of ['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)', '/\t/evil.test', null]) {
    expect(safeInternalPath(value)).toBeNull();
  }
});
