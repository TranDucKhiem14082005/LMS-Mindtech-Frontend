import { mergeSiteContent, SITE_DEFAULTS } from '@mindtech/design-tokens/site-content.js';
import { act, screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fieldsOf, SITE_SECTIONS } from '../src/features/site-content/site-sections.js';
import { problemsOf, toContent, toValues } from '../src/features/site-content/site-form.js';
import { apiError, data, list, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const admin = { 'GET /auth/session': data(USERS.admin), 'GET /site-content': data([]) };
const savedAs = (key) => ({ body }) => data({ key, content: body, updatedAt: '2026-12-29T03:00:00.000Z', updatedBy: { id: 'u-admin', fullName: 'Quản Trị' } });

test('biểu mẫu mọi trang phủ đủ nội dung gốc và không làm đổi dữ liệu', () => {
  expect(SITE_SECTIONS.map(({ key }) => key).sort()).toEqual(Object.keys(SITE_DEFAULTS).sort());
  const site = mergeSiteContent({});
  for (const section of SITE_SECTIONS) {
    const values = toValues(fieldsOf(section), site[section.key]);
    expect(toContent(fieldsOf(section), values)).toEqual(site[section.key]);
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
  const title = await screen.findByLabelText('Tiêu đề (bắt buộc)');
  expect(title).toHaveValue('Tiêu đề đã sửa');
  await user.type(title, ' x');
  await user.click(screen.getByRole('link', { name: 'Trang chủ' }));
  await user.click(await screen.findByRole('button', { name: 'Ở lại' }));
  expect(title).toHaveValue('Tiêu đề đã sửa x');

  await user.click(screen.getByRole('button', { name: 'Thao tác khác' }));
  await user.click(screen.getByRole('menuitem', { name: 'Khôi phục nội dung gốc' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Khôi phục' }));
  await waitFor(() => expect(screen.getByLabelText('Tiêu đề (bắt buộc)')).toHaveValue(SITE_DEFAULTS.contact.title));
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
  expect(calls.filter(({ method }) => method === 'PUT').at(-1).body.blocks).toEqual([{ title: 'Gửi xe', text: '', image: '', linkLabel: 'Xem thêm', link: '' }]);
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

const save = (user) => user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
const lastBody = (calls) => calls.filter(({ method }) => method === 'PUT').at(-1).body;

test('Admin sửa menu: chọn trang có sẵn, chặn liên kết sai, nhập trang ngoài', async () => {
  const calls = mockApi({ ...admin, 'PUT /site-content/layout': savedAs('layout') });
  const { user } = renderApp('/admin/site?tab=layout');
  const menu = within(await screen.findByRole('group', { name: 'Các mục menu' }));
  await user.click(menu.getByRole('button', { name: 'Thêm mục menu' }));
  await save(user);
  expect(await menu.findByText('Nhập chữ hiển thị.')).toBeInTheDocument();
  expect(menu.getByText('Chọn trang hoặc nhập liên kết.')).toBeInTheDocument();
  await user.type(menu.getByLabelText(/^Chữ hiển thị/), 'Blog');
  const target = menu.getByLabelText(/^Bấm vào sẽ mở/);
  await user.selectOptions(target, '/khoa-hoc');
  expect(menu.queryByLabelText('Địa chỉ khác')).not.toBeInTheDocument();
  await user.selectOptions(target, 'Địa chỉ khác');
  const address = menu.getByLabelText('Địa chỉ khác');
  await user.type(address, '//xau.vn');
  await save(user);
  expect(await menu.findByText(/^Liên kết phải bắt đầu bằng \//)).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'PUT')).toBe(false);
  await user.clear(address);
  await user.type(address, 'https://blog.mindtech.vn/a');

  const buttons = within(screen.getByRole('group', { name: 'Các nút' }));
  expect(buttons.getByRole('button', { name: /^Đăng ký học thử \(Nút nổi bật/ })).toBeInTheDocument();
  await user.click(buttons.getByRole('button', { name: 'Chuyển "Đăng nhập" lên' }));
  await save(user);
  expect(await screen.findByText(/^Đã lưu Đầu và cuối trang/)).toBeInTheDocument();
  const { layout } = SITE_DEFAULTS;
  expect(lastBody(calls)).toEqual({ ...layout, menu: [...layout.menu, { label: 'Blog', link: 'https://blog.mindtech.vn/a' }], buttons: [...layout.buttons].reverse() });
});

test('liên kết nhận đúng các dạng Backend cho phép', () => {
  const problem = (type, value) => problemsOf([{ name: 'a', label: 'A', ...type }], { a: value }).a || null;
  for (const value of ['', '/', '/khoa-hoc?q=1#a', 'https://a.vn', 'tel:0384172272', 'mailto:a@b.vn']) expect(problem({ type: 'link' }, value)).toBeNull();
  for (const value of ['//a.vn', '/\\a.vn', 'http://a.vn', 'javascript:alert(1)', '/a b', 'khoa-hoc']) expect(problem({ type: 'link' }, value)).toBeTruthy();
  for (const value of ['/khoa-hoc', 'tel:1', 'http://a.vn']) expect(problem({ format: 'external' }, value)).toBeTruthy();
});

test('Admin ẩn khối và đổi thứ tự khối ở Trang chủ', async () => {
  const calls = mockApi({ ...admin, ...catalog, 'PUT /site-content/home': savedAs('home') });
  const { user } = renderApp('/admin/site?tab=home');
  const sections = within(await screen.findByRole('group', { name: 'Các khối của trang' }));
  await user.click(sections.getByRole('checkbox', { name: 'Hiện khối Điểm mạnh' }));
  expect(screen.getByText(/^Khối này đang ẩn trên trang/)).toBeInTheDocument();
  await user.click(sections.getByRole('button', { name: 'Chuyển "Khóa học nổi bật" lên' }));
  await save(user);
  expect(await screen.findByText(/^Đã lưu Trang chủ/)).toBeInTheDocument();
  expect(lastBody(calls).sections).toEqual([
    { key: 'strengths', isVisible: false },
    ...['concerns', 'courses', 'programs', 'learning', 'blocks', 'cta'].map((key) => ({ key, isVisible: true })),
  ]);
});

test('mục lục nhảy tới đúng phần của trang', async () => {
  mockApi(admin);
  const { user } = renderApp('/admin/site?tab=contact');
  const nav = within(await screen.findByRole('navigation', { name: 'Các phần của trang' }));
  await user.click(nav.getByRole('button', { name: 'Khi tìm trên Google' }));
  expect(within(document.activeElement).getByLabelText('Tiêu đề trên Google')).toHaveValue(SITE_DEFAULTS.contact.seoTitle);
});

test('Admin tắt ô email trong biểu mẫu đăng ký và để trống điện thoại', async () => {
  const calls = mockApi({ ...admin, 'PUT /site-content/general': savedAs('general'), 'PUT /site-content/contact': savedAs('contact') });
  const { user, router } = renderApp('/admin/site?tab=contact');
  await user.click(await screen.findByRole('checkbox', { name: 'Có ô Email' }));
  await save(user);
  expect(await screen.findByText(/^Đã lưu Liên hệ/)).toBeInTheDocument();
  expect(lastBody(calls)).toEqual({ ...SITE_DEFAULTS.contact, hasEmail: false });

  await act(() => router.navigate('/admin/site'));
  const phone = await screen.findByLabelText('Điện thoại/Zalo');
  await user.clear(phone);
  await user.type(phone, 'abc');
  await save(user);
  expect(await screen.findByText(/^Số điện thoại gồm/)).toBeInTheDocument();
  await user.clear(phone);
  await save(user);
  expect(await screen.findByText(/^Đã lưu Thông tin chung/)).toBeInTheDocument();
  expect(lastBody(calls)).toEqual({ ...SITE_DEFAULTS.general, phone: '' });
});

test('Admin sửa bản tiếng Anh: điền sẵn bản có sẵn, lọc câu chưa dịch, chỉ lưu câu đã đổi', async () => {
  const general = { ...SITE_DEFAULTS.general, slogan: 'Học là mê' };
  const savedEnglish = ({ body }) => data({ key: 'general:en', content: body, updatedAt: '2027-01-02T03:00:00.000Z', updatedBy: null });
  const calls = mockApi({
    ...admin,
    'GET /site-content': data([{ key: 'general', content: general, updatedAt: '2026-12-29T03:00:00.000Z', updatedBy: null }]),
    'PUT /site-content/general/translations/en': savedEnglish,
  });
  const { user } = renderApp('/admin/site');
  await user.click(await screen.findByRole('link', { name: /^English, chưa dịch/ }));
  expect(await screen.findByLabelText('Thứ 2 - Thứ 6: 14h - 21h')).toHaveValue('Mon - Fri: 2 pm - 9 pm');
  await user.click(screen.getByRole('checkbox', { name: 'Chỉ hiện 1 câu chưa dịch' }));
  expect(screen.queryByLabelText('Thứ 2 - Thứ 6: 14h - 21h')).not.toBeInTheDocument();
  await user.type(screen.getByLabelText('Học là mê'), 'Learning is fun');
  await user.click(screen.getByRole('button', { name: 'Lưu bản tiếng Anh' }));
  expect(await screen.findByText(/^Đã lưu bản tiếng Anh/)).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PUT').body).toEqual({ 'Học là mê': 'Learning is fun' });
});
