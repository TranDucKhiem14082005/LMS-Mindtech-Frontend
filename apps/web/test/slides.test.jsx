import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { apiError, data, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 0, lessonCount: 1, openedLessonCount: 0 };
const slides = { status: 'processing', count: 0, sourceName: 'Bài 1.pptx', errorMessage: null };
const lesson = {
  id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Bài 1', position: 1, isOpen: false, hasQuiz: true, isActive: false,
  completeOnView: false, content: '', practiceGuide: '', assets: [], classes: [], slides,
};
const ready = { ...slides, status: 'ready', count: 3 };
const failed = { ...slides, status: 'failed', errorMessage: 'Tệp PowerPoint bị hỏng hoặc không đọc được.' };
const admin = (extra) =>
  mockApi({
    'GET /auth/session': data(USERS.admin),
    'GET /courses/c1': data(course),
    'GET /courses/c1/classes': data([]),
    'GET /courses/c1/lessons': data([lesson]),
    'GET /lessons/l1/questions': data([]),
    'GET /lessons/l1/students': data([]),
    'GET /lessons/l1': data(lesson),
    ...extra,
  });
const pptx = (name = 'Bài 1.pptx') => new File(['PK'], name);

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => vi.restoreAllMocks());

test('Admin tạo bài từ PowerPoint rồi tới trang soạn bài', async () => {
  admin();
  const uploads = mockUpload(() => data(lesson, 201));
  const { user, router } = renderApp('/admin/courses/c1?tab=lessons');
  await user.click(await screen.findByRole('button', { name: 'Tạo bài từ PowerPoint' }));
  const dialog = screen.getByRole('dialog', { name: 'Tạo bài từ PowerPoint' });
  const input = within(dialog).getByLabelText('Chọn tệp PowerPoint');
  await userEvent.setup({ applyAccept: false }).upload(input, pptx('bai.pdf'));
  expect(await within(dialog).findByText(/Không hỗ trợ loại tệp này/)).toBeVisible();
  expect(uploads).toHaveLength(0);

  await user.upload(input, pptx());
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/lessons/l1'));
  expect(uploads[0]).toMatchObject({ method: 'POST', path: '/courses/c1/lessons/from-slides' });
  expect(await screen.findByText(/Đang chuyển slide, thường mất/)).toBeVisible();
});

test('hiện lỗi của máy chủ khi tệp có mật khẩu', async () => {
  admin();
  mockUpload(() => apiError(415, 'UNSUPPORTED_FILE', 'Tệp có mật khẩu.'));
  const { user } = renderApp('/admin/courses/c1?tab=lessons');
  await user.click(await screen.findByRole('button', { name: 'Tạo bài từ PowerPoint' }));
  await user.upload(screen.getByLabelText('Chọn tệp PowerPoint'), pptx());
  expect(await screen.findByText('Tệp có mật khẩu.')).toBeVisible();
});

test('lộ trình ghi rõ bài đang chuyển và bài lỗi', async () => {
  admin({ 'GET /courses/c1/lessons': data([lesson, { ...lesson, id: 'l2', title: 'Bài 2', position: 2, slides: failed }, { ...lesson, id: 'l3', title: 'Bài 3', position: 3, slides: null }]) });
  renderApp('/admin/courses/c1?tab=lessons');
  expect(await screen.findByText('Đang chuyển slide')).toBeVisible();
  expect(screen.getAllByText('Lỗi chuyển slide')).toHaveLength(1);
});

test('chuyển lỗi: hiện lý do, thử lại và thay tệp được', async () => {
  let current = { ...lesson, slides: failed };
  const calls = admin({
    'GET /lessons/l1': () => data(current),
    'POST /lessons/l1/slides/retry': () => {
      current = lesson;
      return data(current);
    },
  });
  const uploads = mockUpload(() => data(lesson));
  const { user } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText(failed.errorMessage, { exact: false })).toBeVisible();
  await user.upload(screen.getByLabelText('Thay tệp khác'), pptx('moi.pptx'));
  await waitFor(() => expect(uploads[0]).toMatchObject({ method: 'PUT', path: '/lessons/l1/slides' }));
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText(/Đang chuyển slide, thường mất/)).toBeVisible();
  expect(calls.some(({ method, path }) => method === 'POST' && path === '/lessons/l1/slides/retry')).toBe(true);
});

test('bài không có slide thì trang soạn không có phần Slide', async () => {
  admin({ 'GET /lessons/l1': data({ ...lesson, slides: null }) });
  renderApp('/admin/lessons/l1');
  await screen.findByRole('heading', { name: 'Tệp và video' });
  expect(screen.queryByRole('heading', { name: 'Slide bài giảng' })).toBeNull();
});

test('học sinh xem từng slide bằng nút và bàn phím', async () => {
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /lessons/l1': data({ ...lesson, isActive: undefined, status: 'open', isOpen: true, slides: { status: 'ready', count: 3 } }) });
  const { user } = renderApp('/student/lessons/l1');
  const image = (number) => screen.getByRole('img', { name: `Slide ${number} trên 3` });
  await screen.findByText('Slide 1/3');
  expect(image(1)).toHaveAttribute('src', '/api/v1/lessons/l1/slides/1');
  const next = screen.getByRole('button', { name: 'Tiếp' });
  await user.click(screen.getByRole('button', { name: 'Trước' }));
  expect(screen.getByText('Slide 1/3')).toBeVisible();
  await user.click(next);
  expect(image(2)).toHaveAttribute('src', '/api/v1/lessons/l1/slides/2');
  await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(screen.getByText('Slide 3/3')).toBeVisible();
  expect(next).toHaveAttribute('aria-disabled', 'true');
  expect(next).toHaveFocus();
  await user.keyboard('{ArrowLeft}');
  fireEvent.error(image(2));
  expect(screen.getByText('Không tải được slide này.')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Tải lại' }));
  expect(image(2)).toBeVisible();
});

test('Admin xem trước slide đã sẵn sàng', async () => {
  admin({ 'GET /lessons/l1': data({ ...lesson, slides: ready }) });
  const { user } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText(/Đã sẵn sàng 3 slide/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Xem trước' }));
  expect(within(screen.getByRole('dialog')).getByText('Slide 1/3')).toBeVisible();
});
