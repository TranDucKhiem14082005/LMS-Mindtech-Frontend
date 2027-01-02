import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { apiError, data, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 0, lessonCount: 1, openedLessonCount: 0 };
const slides = { status: 'processing', count: 0, kind: 'pptx', sourceName: 'Bài 1.pptx', errorMessage: null };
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
const file = (name, size) => {
  const result = new File(['x'], name);
  if (size) Object.defineProperty(result, 'size', { value: size });
  return result;
};
const sentFiles = ({ body }) => body.getAll('file').map(({ name }) => name);
const MB = 1024 * 1024;

async function openDialog(onUpload = () => data(lesson, 201)) {
  admin();
  const uploads = mockUpload(onUpload);
  const app = renderApp('/admin/courses/c1?tab=lessons');
  await app.user.click(await screen.findByRole('button', { name: 'Tạo từ PowerPoint, PDF, ảnh' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Tạo bài từ tệp có sẵn' }));
  const anyFile = userEvent.setup({ applyAccept: false });
  const pick = (files, label = 'Chọn tệp') => anyFile.upload(dialog.getByLabelText(label, { selector: 'input' }), files);
  const names = () => dialog.getAllByRole('listitem').map((row) => within(row).getByText(/\.(jpg|png)$/).textContent);
  return { ...app, uploads, dialog, pick, names };
}

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => vi.restoreAllMocks());

test.each([
  ['bai-5.pptx', 'bai-5'],
  ['Robot dò line.pdf', 'Robot dò line'],
])('Admin tạo bài từ %s: tên điền sẵn theo tệp rồi tới trang soạn bài', async (name, title) => {
  const { user, router, uploads, dialog, pick } = await openDialog();
  expect(dialog.queryByRole('button', { name: 'Tạo bài học' })).toBeNull();
  await pick(file(name));
  expect(dialog.getByLabelText(/Tên bài học/)).toHaveValue(title);
  expect(Boolean(dialog.queryByText(/Hiệu ứng, ảnh động/))).toBe(name.endsWith('.pptx'));
  await user.click(dialog.getByRole('button', { name: 'Tạo bài học' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/lessons/l1'));
  expect(uploads[0]).toMatchObject({ method: 'POST', path: '/courses/c1/lessons/from-slides' });
  expect(sentFiles(uploads[0])).toEqual([name]);
  expect(uploads[0].body.get('title')).toBe(title);
});

test('ghép nhiều ảnh: xếp theo tên, đổi thứ tự, bỏ bớt, thêm ảnh và bắt buộc tên bài', async () => {
  const { user, router, uploads, dialog, pick, names } = await openDialog();
  await pick([file('10.jpg'), file('2.jpg'), file('1.jpg')]);
  expect(names()).toEqual(['1.jpg', '2.jpg', '10.jpg']);
  await user.click(dialog.getByRole('button', { name: 'Chuyển "10.jpg" lên' }));
  await pick(file('0.png'), 'Thêm ảnh');
  await user.click(dialog.getByRole('button', { name: 'Bỏ ảnh 1.jpg' }));
  expect(names()).toEqual(['10.jpg', '2.jpg', '0.png']);
  expect(dialog.getByText('3 ảnh, mỗi ảnh một slide')).toBeVisible();

  await user.click(dialog.getByRole('button', { name: 'Tạo bài học' }));
  expect(dialog.getByText('Nhập tên bài học.')).toBeVisible();
  expect(uploads).toHaveLength(0);
  await user.type(dialog.getByLabelText(/Tên bài học/), 'Lắp ráp');
  await user.click(dialog.getByRole('button', { name: 'Tạo bài học' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/lessons/l1'));
  expect(sentFiles(uploads[0])).toEqual(['10.jpg', '2.jpg', '0.png']);
});

test.each([
  ['sai loại', [file('bai.docx')], /Không dùng được tệp "bai.docx"/],
  ['tài liệu quá lớn', [file('bai.pdf', 51 * MB)], 'Tệp "bai.pdf" quá lớn. Tối đa 50 MB.'],
  ['ảnh quá lớn', [file('anh.jpg', 16 * MB)], 'Tệp "anh.jpg" quá lớn. Tối đa 15 MB.'],
  ['PDF lẫn ảnh', [file('bai.pdf'), file('anh.jpg')], /PowerPoint và PDF chỉ tải từng tệp một/],
  ['quá 100 ảnh', Array.from({ length: 101 }, (_, index) => file(`${index}.jpg`)), 'Mỗi bài tối đa 100 ảnh.'],
  ['quá 200 MB', Array.from({ length: 14 }, (_, index) => file(`${index}.jpg`, 15 * MB)), 'Tổng dung lượng ảnh tối đa 200 MB.'],
])('không nhận tệp: %s', async (_, files, message) => {
  const { dialog, pick } = await openDialog();
  await pick(files);
  expect(await dialog.findByText(message)).toBeVisible();
  expect(dialog.queryByRole('button', { name: 'Tạo bài học' })).toBeNull();
});

test('kéo thả tệp vào hộp chọn', async () => {
  const { dialog } = await openDialog();
  fireEvent.drop(dialog.getByText(/Kéo tệp thả vào đây/), { dataTransfer: { types: ['Files'], files: [file('bai.pdf')] } });
  expect(await dialog.findByText('bai.pdf')).toBeVisible();
});

test('hiện lỗi của máy chủ và giữ tệp đã chọn', async () => {
  const { user, dialog, pick } = await openDialog(() => apiError(415, 'UNSUPPORTED_FILE', 'Tệp có mật khẩu.'));
  await pick(file('bai.pdf'));
  await user.click(dialog.getByRole('button', { name: 'Tạo bài học' }));
  expect(await dialog.findByText('Tệp có mật khẩu.')).toBeVisible();
  expect(dialog.getByText('bai.pdf')).toBeVisible();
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
  await user.upload(screen.getByLabelText('Chọn tệp', { selector: 'input' }), file('moi.pdf'));
  await user.click(screen.getByRole('button', { name: 'Thay tệp' }));
  await waitFor(() => expect(uploads[0]).toMatchObject({ method: 'PUT', path: '/lessons/l1/slides' }));
  expect(uploads[0].body.has('title')).toBe(false);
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

test('phóng to, thu nhỏ và khung theo khổ trang dọc', async () => {
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /lessons/l1': data({ ...lesson, isActive: undefined, status: 'open', isOpen: true, slides: { status: 'ready', count: 2 } }) });
  const { user } = renderApp('/student/lessons/l1');
  const image = await screen.findByRole('img', { name: 'Slide 1 trên 2' });
  Object.defineProperties(image, { naturalWidth: { value: 1000 }, naturalHeight: { value: 2000 } });
  fireEvent.load(image);
  expect(image.parentElement.style.getPropertyValue('--slide-ratio')).toBe('0.5');
  await user.click(screen.getByRole('button', { name: 'Phóng to' }));
  expect(screen.getByRole('group', { name: /Slide đang phóng to/ })).toHaveAttribute('tabindex', '0');
  await user.click(screen.getByRole('button', { name: 'Thu nhỏ' }));
  expect(screen.queryByRole('group', { name: /Slide đang phóng to/ })).toBeNull();
});

test('Admin xem trước slide đã sẵn sàng', async () => {
  admin({ 'GET /lessons/l1': data({ ...lesson, slides: ready }) });
  const { user } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText(/Đã sẵn sàng 3 slide/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Xem trước' }));
  expect(within(screen.getByRole('dialog')).getByText('Slide 1/3')).toBeVisible();
});
