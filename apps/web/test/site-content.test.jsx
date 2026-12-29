import { SITE_DEFAULTS } from '@mindtech/design-tokens/site-content.js';
import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fieldsOf, SITE_SECTIONS } from '../src/features/site-content/site-sections.js';
import { problemsOf, toContent, toValues } from '../src/features/site-content/site-form.js';
import { apiError, data, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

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
