import { SITE_DEFAULTS } from '@mindtech/design-tokens/site-content.js';
import { act, screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fieldsOf, SITE_SECTIONS } from '../src/features/site-content/site-sections.js';
import { problemsOf, toContent, toValues } from '../src/features/site-content/site-form.js';
import { apiError, data, list, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const admin = { 'GET /auth/session': data(USERS.admin), 'GET /site-content': data([]) };
const savedAs = (key) => ({ body }) => data({ key, content: body, updatedAt: '2026-12-29T03:00:00.000Z', updatedBy: { id: 'u-admin', fullName: 'Quản Trị' } });

test('biểu mẫu mọi trang phủ đủ nội dung gốc và không làm đổi dữ liệu', () => {
  expect(SITE_SECTIONS.map(({ key }) => key).sort()).toEqual(Object.keys(SITE_DEFAULTS).sort());
  for (const section of SITE_SECTIONS) {
    const values = toValues(fieldsOf(section), SITE_DEFAULTS[section.key]);
    expect(toContent(fieldsOf(section), values)).toEqual(SITE_DEFAULTS[section.key]);
    expect(Object.values(problemsOf(fieldsOf(section), values)).filter(Boolean)).toEqual([]);
  }
});

test('Admin sửa thông tin liên hệ: chặn liên kết sai rồi lưu', async () => {
  const calls = mockApi({ ...admin, 'PUT /site-content/general': savedAs('general') });
  const { user } = renderApp('/admin/site');
  const phone = await screen.findByLabelText(/^Điện thoại\/Zalo/);
  expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toBeDisabled();
  await user.clear(phone);
  await user.type(phone, '0900 000 000');
  const facebook = screen.getByLabelText(/^Trang Facebook/);
  await user.clear(facebook);
  await user.type(facebook, 'javascript:alert(1)');
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText('Liên kết phải bắt đầu bằng https://')).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'PUT')).toBe(false);
  await user.clear(facebook);
  await user.type(facebook, 'https://facebook.com/abc');
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText(/^Đã lưu Thông tin chung/)).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PUT').body).toEqual({ ...SITE_DEFAULTS.general, phone: '0900 000 000', facebook: 'https://facebook.com/abc' });
});

test('Admin thêm, bỏ, đổi thứ tự sự kiện và tải ảnh; lỗi từ máy chủ mở đúng mục', async () => {
  const uploads = mockUpload(() => ({ status: 201, body: { data: { id: 'anh-1' } } }));
  let isFirst = true;
  const calls = mockApi({
    ...admin,
    'PUT /site-content/activities': (request) => {
      if (!isFirst) return savedAs('activities')(request);
      isFirst = false;
      return apiError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', [{ field: 'events.1.title', message: 'Tên chưa hợp lệ.' }]);
    },
  });
  const { user } = renderApp('/admin/site?tab=activities');
  const events = within(await screen.findByRole('group', { name: 'Danh sách sự kiện' }));
  const [first, second, third, last] = SITE_DEFAULTS.activities.events;

  await user.click(events.getByRole('button', { name: `Chuyển "${first.title}" xuống` }));
  await user.click(events.getByRole('button', { name: last.title }));
  await user.click(events.getByRole('button', { name: `Bỏ sự kiện: ${last.title}` }));
  await user.click(events.getByRole('button', { name: 'Thêm sự kiện' }));
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await events.findByText('Nhập tên sự kiện.')).toBeInTheDocument();
  await user.type(events.getByLabelText(/^Tên sự kiện/), 'Trại hè');
  await user.type(events.getByLabelText(/^Thời gian/), '01/06/2027');
  await user.upload(events.getByLabelText('Tải ảnh lên'), new File(['x'], 'trai-he.png', { type: 'image/png' }));
  await waitFor(() => expect(events.getByLabelText('Hoặc chọn ảnh có sẵn')).toHaveValue('anh-1'));
  expect(uploads[0]).toMatchObject({ method: 'POST', path: '/site-images' });

  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await events.findByText('Tên chưa hợp lệ.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText(/^Đã lưu Hoạt động/)).toBeInTheDocument();
  expect(calls.filter(({ method }) => method === 'PUT').at(-1).body.events).toEqual([second, first, third, { title: 'Trại hè', date: '01/06/2027', text: '', image: 'anh-1' }]);
});

test('đổi tab khi chưa lưu thì hỏi; khôi phục nội dung gốc', async () => {
  let sections = [{ key: 'contact', content: { title: 'Tiêu đề đã sửa', lead: '' }, updatedAt: '2026-12-29T03:00:00.000Z', updatedBy: null }];
  mockApi({
    ...admin,
    'GET /site-content': () => data(sections),
    'DELETE /site-content/contact': () => {
      sections = [];
      return { status: 204 };
    },
  });
  const { user } = renderApp('/admin/site?tab=contact');
  const title = await screen.findByLabelText(/^Tiêu đề/);
  expect(title).toHaveValue('Tiêu đề đã sửa');
  await user.type(title, ' x');
  await user.click(screen.getByRole('link', { name: 'Trang chủ' }));
  await user.click(await screen.findByRole('button', { name: 'Ở lại' }));
  expect(title).toHaveValue('Tiêu đề đã sửa x');

  await user.click(screen.getByRole('button', { name: 'Thao tác khác' }));
  await user.click(screen.getByRole('menuitem', { name: 'Khôi phục nội dung gốc' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Khôi phục' }));
  await waitFor(() => expect(screen.getByLabelText(/^Tiêu đề/)).toHaveValue(SITE_DEFAULTS.contact.title));
});

test('Admin thêm cơ sở, thông tin bổ sung và khối nội dung không ảnh', async () => {
  const calls = mockApi({ ...admin, 'PUT /site-content/general': savedAs('general'), 'PUT /site-content/contact': savedAs('contact') });
  const { user, router } = renderApp('/admin/site');
  const branches = within(await screen.findByRole('group', { name: 'Các cơ sở' }));
  await user.click(branches.getByRole('button', { name: 'Thêm cơ sở' }));
  await user.type(branches.getByLabelText(/^Tên cơ sở/), 'Cơ sở 2');
  await user.type(branches.getByLabelText(/^Liên kết bản đồ/), 'http://x');
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await branches.findByText('Nhập địa chỉ.')).toBeInTheDocument();
  expect(branches.getByText('Liên kết phải bắt đầu bằng https://')).toBeInTheDocument();
  await user.type(branches.getByLabelText(/^Địa chỉ/), '1 Trần Phú');
  await user.clear(branches.getByLabelText(/^Liên kết bản đồ/));
  const extras = within(screen.getByRole('group', { name: 'Các thông tin' }));
  await user.click(extras.getByRole('button', { name: 'Thêm thông tin' }));
  await user.type(extras.getByLabelText(/^Tên thông tin/), 'Zalo');
  await user.selectOptions(extras.getByLabelText('Biểu tượng'), 'phone');
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText(/^Đã lưu Thông tin chung/)).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PUT').body).toMatchObject({
    branches: [{ name: 'Cơ sở 2', address: '1 Trần Phú', phone: '', mapUrl: '' }],
    extras: [{ icon: 'phone', title: 'Zalo', text: '', link: '' }],
  });

  await act(() => router.navigate('/admin/site?tab=contact'));
  const blocks = within(await screen.findByRole('group', { name: 'Các khối nội dung' }));
  await user.click(blocks.getByRole('button', { name: 'Thêm khối nội dung' }));
  await user.type(blocks.getByLabelText(/^Tiêu đề/), 'Gửi xe');
  expect(blocks.getByText('Chưa có ảnh')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText(/^Đã lưu Liên hệ/)).toBeInTheDocument();
  expect(calls.filter(({ method }) => method === 'PUT').at(-1).body.blocks).toEqual([{ title: 'Gửi xe', text: '', image: '', link: '' }]);
});

const course = (id, name, programId, extra) => ({ id, name, code: id.toUpperCase(), programId, category: 'Lập trình', status: 'active', isPublic: true, lessonCount: 0, ...extra });
const catalog = {
  'GET /courses': list([course('c1', 'Scratch', 'p1'), course('c2', 'Python', 'p1'), course('c3', 'Nháp', 'p1', { status: 'draft' }), course('c4', 'Robot', 'p2')]),
  'GET /programs': data([{ id: 'p1', name: 'Lập trình', description: '', courseCount: 3 }, { id: 'p2', name: 'Robotics', description: '', courseCount: 1 }]),
};

test('Admin chọn, xếp và bỏ khóa nổi bật ở Trang chủ', async () => {
  const saved = { key: 'home', content: { ...SITE_DEFAULTS.home, featured: ['c9'] }, updatedAt: '2026-12-29T03:00:00.000Z', updatedBy: null };
  const calls = mockApi({ ...admin, ...catalog, 'GET /site-content': data([saved]), 'PUT /site-content/home': savedAs('home') });
  const { user } = renderApp('/admin/site?tab=home');
  const featured = within(await screen.findByRole('group', { name: 'Các khóa nổi bật' }));
  const picker = await featured.findByLabelText('Thêm khóa nổi bật');
  expect(within(picker).queryByRole('option', { name: /Nháp/ })).not.toBeInTheDocument();
  await user.click(featured.getByRole('button', { name: 'Bỏ khóa nổi bật: Khóa học đã bị xóa' }));
  await user.selectOptions(picker, 'c1');
  await user.selectOptions(picker, 'c4');
  await user.click(featured.getByRole('button', { name: 'Chuyển "Robot" lên' }));
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText(/^Đã lưu Trang chủ/)).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PUT').body.featured).toEqual(['c4', 'c1']);
});

test('Admin đổi vị trí khóa học ngay ở tab Khóa học và mở trang sửa', async () => {
  const calls = mockApi({ ...admin, ...catalog, 'PUT /programs/p1/courses/order': { status: 204 } });
  const { user } = renderApp('/admin/site?tab=courses');
  await user.click(await screen.findByRole('button', { name: 'Chuyển "Python" lên' }));
  await waitFor(() => expect(calls.find(({ method }) => method === 'PUT')?.body).toEqual({ courseIds: ['c2', 'c1', 'c3'] }));
  expect(screen.getByRole('link', { name: 'Sửa khóa học: Python' })).toHaveAttribute('href', expect.stringContaining('/admin/courses/c2/edit'));
  expect(screen.getByText('Đang ẩn trên trang giới thiệu')).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Chương trình'), 'p2');
  expect(screen.getByRole('link', { name: 'Robot' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Đổi vị trí chương trình' }));
  expect(screen.getByRole('dialog', { name: 'Chương trình học' })).toBeInTheDocument();
});
