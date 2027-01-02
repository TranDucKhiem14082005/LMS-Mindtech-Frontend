import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { reloadPage } from '../src/utils/reload-page.js';
import { data, mockApi, renderApp, USERS } from './render-app.jsx';

vi.mock('../src/utils/reload-page.js', () => ({ reloadPage: vi.fn() }));

const SETTINGS = { theme: 'light', textSize: 'normal', reduceMotion: false, mutedNotifications: [] };
const root = document.documentElement;
const setCookie = (name, value) => (document.cookie = `${name}=${value}; path=/`);
const saved = ({ body }) => data({ ...SETTINGS, ...body });
const signedIn = (settings = SETTINGS) => ({ 'GET /auth/session': data({ ...USERS.student, settings }), 'PATCH /me/settings': saved });
const patches = (calls) => calls.filter(({ method }) => method === 'PATCH').map(({ body }) => body);

beforeEach(() => vi.mocked(reloadPage).mockClear());
afterEach(() => {
  localStorage.clear();
  root.dataset.theme = 'light';
});

test('chưa đăng nhập: đổi sáng, tối và ngôn ngữ giữ trên thiết bị', async () => {
  const calls = mockApi({ 'GET /auth/session': data(null) });
  const { user } = renderApp('/login');
  await user.click(await screen.findByRole('button', { name: 'Đổi giao diện sáng hoặc tối' }));
  expect(root.dataset.theme).toBe('dark');
  const languages = within(screen.getByRole('group', { name: 'Ngôn ngữ' }));
  expect(languages.getByRole('button', { name: 'Tiếng Việt' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(languages.getByRole('button', { name: 'English' }));
  await waitFor(() => expect(reloadPage).toHaveBeenCalledTimes(1));
  expect(document.cookie).toContain('lms_language=en');
  expect(document.cookie).toContain('lms_display_pending=theme.language');
  expect(patches(calls)).toEqual([]);
});

test('lựa chọn trước khi đăng nhập được lưu vào tài khoản, không bị cài đặt cũ ghi đè', async () => {
  setCookie('lms_theme', 'dark');
  setCookie('lms_display_pending', 'theme');
  const calls = mockApi(signedIn());
  renderApp('/student/settings');
  await waitFor(() => expect(patches(calls)).toEqual([{ theme: 'dark' }]));
  expect(await screen.findByRole('radio', { name: 'Tối' })).toBeChecked();
  expect(root.dataset.theme).toBe('dark');
  expect(document.cookie).not.toContain('lms_display_pending');
});

test('đã đăng nhập: nút trên thanh menu lưu vào tài khoản, trang Cài đặt đổi theo', async () => {
  const calls = mockApi(signedIn());
  const { user } = renderApp('/student/settings');
  await user.click(await screen.findByRole('button', { name: 'Đổi giao diện sáng hoặc tối' }));
  await waitFor(() => expect(screen.getByRole('radio', { name: 'Tối' })).toBeChecked());
  await user.click(screen.getByRole('button', { name: 'English' }));
  await waitFor(() => expect(reloadPage).toHaveBeenCalledTimes(1));
  expect(patches(calls)).toEqual([{ theme: 'dark' }, { language: 'en' }]);
});

test('tài khoản đã chọn tiếng Anh thì thiết bị mới cũng mở tiếng Anh', async () => {
  mockApi(signedIn({ ...SETTINGS, language: 'en' }));
  renderApp('/student/settings');
  await act(async () => {});
  await waitFor(() => expect(reloadPage).toHaveBeenCalledTimes(1));
  expect(document.cookie).toContain('lms_language=en');
});
