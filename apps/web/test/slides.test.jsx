import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { apiError, data, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 0, lessonCount: 1, openedLessonCount: 0 };
const deck = { id: 'd1', section: 'content', name: 'Bài giảng', status: 'processing', count: 0, kind: 'pptx', sourceName: 'Bài 1.pptx', errorMessage: null, canPrint: false };
const lesson = {
  id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Bài 1', position: 1, isOpen: false, hasQuiz: true, isActive: false,
  completeOnView: false, content: '', practiceGuide: '', assets: [], slideDecks: [deck], slideStatus: 'processing', classes: [],
};
const ready = { ...deck, status: 'ready', count: 3 };
const guide = { ...ready, id: 'd2', section: 'practice', name: 'Phiếu lắp ráp', kind: 'pdf', sourceName: 'lap-rap.pdf', canPrint: true };
const failed = { ...deck, status: 'failed', errorMessage: 'Tệp PowerPoint bị hỏng hoặc không đọc được.' };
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
  ['bai-5.pptx', 'bai-5', 99 * MB],
  ['Robot dò line.pdf', 'Robot dò line'],
])('Admin tạo bài từ %s: tên điền sẵn theo tệp rồi tới trang soạn bài', async (name, title, size) => {
  const { user, router, uploads, dialog, pick } = await openDialog();
  expect(dialog.queryByRole('button', { name: 'Tạo bài học' })).toBeNull();
  await pick(file(name, size));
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
  ['PDF quá lớn', [file('bai.pdf', 51 * MB)], 'Tệp "bai.pdf" quá lớn. Tối đa 50 MB.'],
  ['PowerPoint quá lớn', [file('bai.pptx', 101 * MB)], 'Tệp "bai.pptx" quá lớn. Tối đa 100 MB.'],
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
  admin({ 'GET /courses/c1/lessons': data([lesson, { ...lesson, id: 'l2', title: 'Bài 2', position: 2, slideStatus: 'failed' }, { ...lesson, id: 'l3', title: 'Bài 3', position: 3, slideStatus: null }]) });
  renderApp('/admin/courses/c1?tab=lessons');
  expect(await screen.findByText('Đang chuyển tệp')).toBeVisible();
  expect(screen.getAllByText('Lỗi chuyển tệp')).toHaveLength(1);
});

test('chuyển lỗi: hiện lý do, thử lại và thay tệp được', async () => {
  let current = { ...lesson, slideDecks: [failed], slideStatus: 'failed' };
  const calls = admin({
    'GET /lessons/l1': () => data(current),
    'POST /slide-decks/d1/retry': () => {
      current = lesson;
      return data(deck);
    },
  });
  const uploads = mockUpload(() => data(deck));
  const { user } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText(failed.errorMessage)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Thay tệp khác' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Thay tệp: Bài giảng' }));
  await user.upload(dialog.getByLabelText('Chọn tệp', { selector: 'input' }), file('moi.pdf'));
  expect(dialog.queryByLabelText(/Tên hiển thị/)).toBeNull();
  await user.click(dialog.getByRole('button', { name: 'Thay tệp' }));
  await waitFor(() => expect(uploads[0]).toMatchObject({ method: 'PUT', path: '/slide-decks/d1/files' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Đang chuyển đổi')).toBeVisible();
  expect(calls.some(({ method, path }) => method === 'POST' && path === '/slide-decks/d1/retry')).toBe(true);
});

test('thêm tệp thực hành vào chính bài đang soạn, không tạo bài mới', async () => {
  admin({ 'GET /lessons/l1': data({ ...lesson, slideDecks: [ready], slideStatus: 'ready' }) });
  const uploads = mockUpload(() => data(guide, 201));
  const { user, router } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText(/^Chưa có tệp. Thêm hướng dẫn lắp ráp/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Thêm tệp vào tệp thực hành' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Thêm tệp thực hành' }));
  await user.upload(dialog.getByLabelText('Chọn tệp', { selector: 'input' }), file('lap-rap.pdf'));
  const name = dialog.getByLabelText(/Tên hiển thị/);
  expect(name).toHaveValue('lap-rap');
  await user.clear(name);
  await user.click(dialog.getByRole('button', { name: 'Thêm vào bài' }));
  expect(dialog.getByText('Nhập tên hiển thị.')).toBeVisible();
  await user.type(name, 'Phiếu lắp ráp');
  await user.click(dialog.getByRole('button', { name: 'Thêm vào bài' }));
  await waitFor(() => expect(uploads).toHaveLength(1));
  expect(uploads[0]).toMatchObject({ method: 'POST', path: '/lessons/l1/slide-decks' });
  expect([uploads[0].body.get('section'), uploads[0].body.get('name'), sentFiles(uploads[0])]).toEqual(['practice', 'Phiếu lắp ráp', ['lap-rap.pdf']]);
  expect(router.state.location.pathname).toBe('/admin/lessons/l1');
});

test('sắp xếp, đổi tên và xóa từng tệp; mỗi phần có danh sách riêng', async () => {
  const second = { ...guide, id: 'd3', name: 'Ảnh mẫu', kind: 'images', sourceName: '4 ảnh' };
  const calls = admin({
    'GET /lessons/l1': data({ ...lesson, slideDecks: [ready, guide, second], slideStatus: 'ready' }),
    'PUT /lessons/l1/slide-decks/order': { status: 204 },
    'PATCH /slide-decks/d2': data(guide),
    'DELETE /slide-decks/d2': { status: 204 },
  });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Chuyển "Phiếu lắp ráp" xuống' }));
  const sent = (method) => calls.find((call) => call.method === method)?.body;
  await waitFor(() => expect(sent('PUT')).toEqual({ section: 'practice', deckIds: ['d3', 'd2'] }));
  const act = async (item) => {
    await user.click(screen.getByRole('button', { name: 'Thao tác: Phiếu lắp ráp' }));
    await user.click(screen.getByRole('menuitem', { name: item }));
  };
  await act('Đổi tên');
  const field = screen.getByLabelText(/Tên hiển thị/);
  await user.clear(field);
  await user.type(field, 'Phiếu 1');
  await user.click(screen.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(sent('PATCH')).toEqual({ name: 'Phiếu 1' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await act('Xóa');
  await user.click(screen.getByRole('button', { name: 'Xóa tệp' }));
  await waitFor(() => expect(calls.some(({ method, path }) => method === 'DELETE' && path === '/slide-decks/d2')).toBe(true));
});

test('học sinh: bài giảng ở đầu bài, tệp thực hành ở phần Thực hành, chỉ tệp thực hành in và tải về được', async () => {
  const slideDecks = [{ id: 'd1', section: 'content', name: 'Bài giảng', count: 3, canPrint: false }, { id: 'd2', section: 'practice', name: 'Phiếu lắp ráp', count: 2, canPrint: true }];
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /lessons/l1': data({ ...lesson, status: 'open', isOpen: true, slideDecks }) });
  const { user } = renderApp('/student/lessons/l1');
  expect(within(await screen.findByRole('region', { name: 'Bài giảng' })).getByText('Slide 1/3')).toBeVisible();
  const practice = within(screen.getByRole('region', { name: 'Phiếu lắp ráp' }));
  await user.click(practice.getByRole('button', { name: 'Tiếp' }));
  expect(practice.getByText('Trang 2/2')).toBeVisible();
  expect(screen.getByText('Slide 1/3')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Thực hành' })).toBeVisible();
  const print = screen.getAllByRole('link', { name: /^Mở để in/ });
  expect(print.map((link) => [link.getAttribute('href'), link.target])).toEqual([['/api/v1/slide-decks/d2/pdf', '_blank']]);
  expect(screen.getByRole('link', { name: 'Tải về: Phiếu lắp ráp' })).toHaveAttribute('href', '/api/v1/slide-decks/d2/pdf?download=1');
});

test('học sinh xem từng slide bằng nút và bàn phím', async () => {
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /lessons/l1': data({ ...lesson, isActive: undefined, status: 'open', isOpen: true, slideDecks: [{ id: 'd1', section: 'content', name: 'Bài giảng', count: 3, canPrint: false }] }) });
  const { user } = renderApp('/student/lessons/l1');
  const image = (number) => screen.getByRole('img', { name: `Slide ${number} trên 3` });
  await screen.findByText('Slide 1/3');
  expect(image(1)).toHaveAttribute('src', '/api/v1/slide-decks/d1/slides/1');
  const next = screen.getByRole('button', { name: 'Tiếp' });
  await user.click(screen.getByRole('button', { name: 'Trước' }));
  expect(screen.getByText('Slide 1/3')).toBeVisible();
  await user.click(next);
  expect(image(2)).toHaveAttribute('src', '/api/v1/slide-decks/d1/slides/2');
  await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(screen.getByText('Slide 3/3')).toBeVisible();
  expect(next).toHaveAttribute('aria-disabled', 'true');
  expect(next).toHaveFocus();
  await user.keyboard('{ArrowLeft}');
  fireEvent.error(image(2));
  expect(screen.getByText('Không tải được trang này.')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Tải lại' }));
  expect(image(2)).toBeVisible();
});

test('phóng to, thu nhỏ và khung theo khổ trang dọc', async () => {
  mockApi({ 'GET /auth/session': data(USERS.student), 'GET /lessons/l1': data({ ...lesson, isActive: undefined, status: 'open', isOpen: true, slideDecks: [{ id: 'd1', section: 'content', name: 'Bài giảng', count: 2, canPrint: false }] }) });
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
  admin({ 'GET /lessons/l1': data({ ...lesson, slideDecks: [ready, failed], slideStatus: 'failed' }) });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Xem trước' }));
  const dialog = within(screen.getByRole('dialog'));
  expect(await dialog.findByText('Slide 1/3')).toBeVisible();
  expect(dialog.getByText(/Chưa chuyển được tệp này/)).toBeVisible();
});
