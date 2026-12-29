import { chromium } from 'playwright-core';
import { deflateSync, crc32 } from 'node:zlib';
import { readFile } from 'node:fs/promises';

const {
  E2E_BASE_URL = 'http://localhost:5173',
  E2E_LANDING_URL = E2E_BASE_URL,
  E2E_ADMIN_USER,
  E2E_ADMIN_PASSWORD,
  E2E_CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  E2E_VIDEO,
} = process.env;
if (!E2E_ADMIN_USER || !E2E_ADMIN_PASSWORD) {
  console.error('Thiếu E2E_ADMIN_USER hoặc E2E_ADMIN_PASSWORD.');
  process.exit(1);
}
const WEB = `${E2E_BASE_URL}/app`;
const PW = 'Mat-khau-e2e-1';
const RUN = Date.now().toString(36);
const TEACHER = `Cô Kiểm Tra ${RUN}`;
const STUDENT = `Em Kiểm Tra ${RUN}`;
const COURSE = `Khóa kiểm tra ${RUN}`;
const CODE = `KT-${RUN}`;
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc32 ? crc32(b) : 0); return Buffer.concat([l, b, c]); };
const W = 320, H = 180, ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W); ihdr.writeUInt32BE(H, 4); ihdr.set([8, 2, 0, 0, 0], 8);
const raw = Buffer.alloc((W * 3 + 1) * H, 180);  for (let y = 0; y < H; y++) raw[y * (W * 3 + 1)] = 0;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
const browser = await chromium.launch({ executablePath: E2E_CHROME });
let where = '';
const problems = [];
const apiCalls = new Map();
const step = (t) => { where = t; console.log('-', t); };
const check = (ok, message) => { if (!ok) throw new Error(message); };
async function session(user, pass = PW) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 900 }, locale: 'vi-VN', ignoreHTTPSErrors: true });
  const page = await ctx.newPage(); page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => problems.push(`[${where}] ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().startsWith('Failed to load resource')) problems.push(`[${where}] ${m.text()}`); });
  page.on('response', (res) => {
    const { pathname } = new URL(res.url());
    if (!pathname.startsWith('/api/')) return;
    const key = `${res.status()} ${res.request().method()} ${pathname.replace('/api/v1', '').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, ':id')}`;
    if (!apiCalls.has(key)) apiCalls.set(key, where);
    if (res.status() >= 500) problems.push(`[${where}] ${key}`);
  });
  page.on('response', async (r) => { if (r.url().includes('/api/') && r.status() >= 400 && !(r.url().endsWith('/me') && r.status() === 401)) console.log('  api', r.status(), r.request().method(), r.url().split('/v1')[1], (await r.text().catch(() => '')).slice(0, 200)); });
  
  await page.goto(`${WEB}/login`);
  await page.getByLabel('Email hoặc tên tài khoản').fill(user); await page.getByLabel('Mật khẩu', { exact: true }).fill(pass);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.getByRole('button', { name: 'Đăng xuất' }).waitFor();
  return page;
}
const btn = (p, name) => p.getByRole('button', { name });
const seen = (p, t) => p.getByText(t).first().waitFor();
try {
  step('admin login'); const a = await session(E2E_ADMIN_USER, E2E_ADMIN_PASSWORD); await seen(a, 'Lượt cấp quyền'); 
  for (const [name, user, role] of [[TEACHER, `gv.${RUN}`, 'teacher'], [STUDENT, `hs.${RUN}`, 'student']]) {
    step('create ' + user); await a.goto(`${WEB}/admin/users/new`);
    await a.getByLabel(/Họ và tên/).fill(name); await a.getByLabel('Tên tài khoản').fill(user); await a.getByLabel(/Vai trò/).selectOption(role); await a.getByLabel(/Mật khẩu ban đầu/).fill(PW);
    await btn(a, 'Tạo tài khoản').click(); await seen(a, `Đã tạo tài khoản ${name}.`);
  }
  step('user edit/avatar'); await a.goto(`${WEB}/admin/users?q=${STUDENT}`); await a.getByRole('link', { name: STUDENT }).click();
  await a.getByLabel('Số điện thoại').fill('0900000000'); await btn(a, 'Lưu thay đổi').click(); await seen(a, 'Đã lưu thay đổi.');
  await a.getByLabel('Số điện thoại').fill(''); await btn(a, 'Lưu thay đổi').click(); await a.waitForTimeout(500);
  await a.locator('input[type=file]').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png }); await seen(a, 'Đã cập nhật ảnh đại diện.');
  await a.locator('img[src*=avatar]').first().waitFor(); check(await a.locator('img[src*=avatar]').first().evaluate(async (i) => { await i.decode(); return i.naturalWidth; }), 'Ảnh đại diện không hiển thị');
  step('duplicate user'); await a.goto(`${WEB}/admin/users/new`); await a.getByLabel(/Họ và tên/).fill('X'); await a.getByLabel('Tên tài khoản').fill(`gv.${RUN}`); await a.getByLabel(/Mật khẩu ban đầu/).fill(PW); await btn(a, 'Tạo tài khoản').click(); await seen(a, 'Tên đăng nhập đã được sử dụng.');
  step('create course'); await a.goto(`${WEB}/admin/courses/new`); await a.getByLabel(/Tên khóa học/).fill(COURSE); await a.getByLabel(/Mã khóa học/).fill(CODE); await a.getByLabel('Trạng thái').selectOption('active'); await a.getByLabel('Công khai trên trang giới thiệu').check(); await a.getByLabel('Mô tả khóa học').fill('Mô tả'); await btn(a, 'Tạo khóa học').click();
  await seen(a, 'Lộ trình chưa có bài học'); const course = a.url();
  step('thumbnail'); await a.goto(`${course}/edit`); await a.locator('input[type=file]').setInputFiles({ name: 't.png', mimeType: 'image/png', buffer: png }); await seen(a, 'Đã cập nhật ảnh khóa học.');
  await a.getByLabel('Danh mục').fill('Thử'); await btn(a, 'Lưu thay đổi').click(); await seen(a, 'Đã lưu khóa học.'); await a.getByLabel('Danh mục').fill(''); await btn(a, 'Lưu thay đổi').click(); await a.waitForTimeout(500);
  const lessons = [];
  for (const title of ['Bài một', 'Bài hai']) { step('lesson ' + title); await a.goto(course); await btn(a, 'Thêm bài học').first().click(); await a.getByLabel(/Tên bài học/).fill(title); await btn(a, 'Thêm bài học').last().click(); await seen(a, 'Tệp và video'); lessons.push(a.url()); }
  step('lesson content'); await a.goto(lessons[0]); await a.getByLabel('Nội dung bài học', { exact: true }).last().fill('# Chào\n\n<script>window.__xss=1</script>nội dung'); await btn(a, 'Lưu bài học').click(); await seen(a, 'Đã lưu bài học.');
  await a.locator('input[type=file]').setInputFiles({ name: 'sơ đồ.png', mimeType: 'image/png', buffer: png }); await seen(a, 'Đã tải tệp lên.');
  await a.locator('input[type=file]').setInputFiles({ name: 'giả.pdf', mimeType: 'application/pdf', buffer: Buffer.from('khong phai pdf') }); await a.locator('p[id$="-error"]').first().waitFor();
  await btn(a, 'Thêm link video').click(); await a.getByLabel(/Tên video/).fill('Video'); await a.getByLabel(/Link video/).fill('https://vimeo.com/76979871'); await btn(a, 'Thêm link').last().click(); await seen(a, 'Đã thêm link video.');
  if (E2E_VIDEO) { step('video upload'); await a.locator('input[type=file]').setInputFiles({ name: 'bài giảng.mp4', mimeType: 'video/mp4', buffer: await readFile(E2E_VIDEO) }); await a.getByText('bài giảng.mp4').first().waitFor({ timeout: 60000 }); }
  step('questions'); for (const [q, type] of [['Câu A', 'single_choice'], ['Câu B', 'true_false']]) { await btn(a, 'Thêm câu hỏi').click(); await a.getByLabel('Dạng câu hỏi').selectOption(type); await a.getByRole('textbox', { name: /^Câu hỏi/ }).fill(q); if (type === 'single_choice') { await a.getByLabel('Lựa chọn 1', { exact: true }).fill('Phải'); await a.getByLabel('Lựa chọn 2', { exact: true }).fill('Trái'); } await a.getByLabel('Lựa chọn 1 là đáp án đúng').check(); await btn(a, 'Lưu câu hỏi').click(); await a.getByRole('dialog').waitFor({ state: 'detached' }); }
  await btn(a, 'Chuyển "Câu B" lên').click(); await btn(a, 'Ngừng dùng: Câu B').click(); await seen(a, 'Đã ngừng dùng'); await btn(a, 'Dùng lại: Câu B').click(); await seen(a, 'Đã dùng lại');
  step('reorder lessons'); await a.goto(course); await btn(a, 'Chuyển "Bài hai" lên').click(); await a.waitForTimeout(600); await btn(a, 'Chuyển "Bài hai" xuống').click(); await a.waitForTimeout(600);
  step('assign'); await a.goto(`${course}?tab=teachers`); await btn(a, 'Phân công giáo viên').click(); await a.getByLabel(/^Tìm theo tên/).fill(TEACHER); await a.getByRole('radio', { name: TEACHER }).check(); await btn(a, 'Phân công').last().click(); await seen(a, `Đã phân công ${TEACHER}.`);
  step('enrol'); await a.goto(`${WEB}/admin/enrollments`); await btn(a, 'Ghi nhận đăng ký').click(); await a.getByLabel(/^Tìm học sinh theo/).fill(STUDENT); await a.getByRole('radio', { name: STUDENT }).check(); await a.getByLabel(/^Tìm khóa học/).fill(CODE); await a.getByRole('radio', { name: COURSE }).check(); await btn(a, 'Ghi nhận đăng ký').last().click(); await btn(a, `Cấp quyền: ${STUDENT}`).click(); await seen(a, 'đã cấp quyền.');
  step('teacher'); const t = await session(`gv.${RUN}`); await t.getByRole('link', { name: COURSE }).click(); await btn(t, 'Mở bài Bài một').click(); await seen(t, 'học sinh đang có quyền'); check(/Bài một[\s\S]*1 học sinh/.test(await t.getByRole('alertdialog').innerText()), 'Hộp xác nhận thiếu tên bài hoặc số học sinh'); await btn(t, 'Mở bài').last().click(); await seen(t, 'Đã mở bài "Bài một".');
  step('student'); const s = await session(`hs.${RUN}`);
  await s.getByRole('link', { name: COURSE }).click(); await seen(s, 'Chưa mở'); const roadmap = s.url();
  await s.goto(lessons[1].replace('/admin/', '/student/')); await seen(s, 'Bài học này chưa mở');
  await s.goto(lessons[0].replace('/admin/', '/student/') + '/quiz'); await s.getByRole('radio', { name: 'Phải' }).check(); await s.getByRole('radio', { name: 'Sai' }).check(); await btn(s, 'Nộp bài').click(); await s.getByRole('link', { name: 'Xem bài học' }).click(); await btn(s, 'Rời trang').click();
  await s.getByRole('link', { name: 'Làm ôn tập' }).waitFor(); check(!(await s.evaluate(() => window.__xss)), 'Script trong nội dung bài đã chạy'); check(await s.locator('figure img').evaluate(async (i) => { await i.decode(); return i.naturalWidth; }), 'Ảnh bài học không hiển thị');
  if (E2E_VIDEO) {
    step('video seek');
    const time = await s.locator('video').evaluate(async (v) => { v.preload = 'auto'; v.muted = true; v.load(); if (v.readyState < 1) await new Promise((r, j) => { v.onloadedmetadata = r; v.onerror = () => j(new Error('Không phát được video')); }); const target = v.duration * 0.8; const done = new Promise((r) => { v.onseeked = r; }); v.currentTime = target; await done; return Math.abs(v.currentTime - target); });
    check(time < 1, 'Không tua được video');
  }
  
  await s.getByRole('link', { name: 'Làm ôn tập' }).click(); await s.getByRole('radio', { name: 'Phải' }).check(); await s.getByRole('radio', { name: 'Sai' }).check(); await btn(s, 'Nộp bài').click(); await seen(s, 'Em đã hoàn thành'); 
  step('quiz changed mid way'); await s.getByRole('link', { name: 'Làm lại' }).click(); await s.getByRole('radio', { name: 'Phải' }).check(); await s.getByRole('radio', { name: 'Đúng', exact: true }).check();
  await a.goto(lessons[0]); await btn(a, 'Sửa: Câu A').click(); await a.getByLabel('Lựa chọn 2', { exact: true }).fill('Trái mới'); await btn(a, 'Lưu câu hỏi').click(); await a.getByRole('dialog').waitFor({ state: 'detached' });
  await btn(s, 'Nộp bài').click(); await btn(s, 'Tải lại câu hỏi').click(); await s.getByRole('radio', { name: 'Trái mới' }).check(); await s.getByRole('radio', { name: 'Đúng', exact: true }).check(); await btn(s, 'Nộp bài').click(); await seen(s, 'Em đã hoàn thành');
  await s.goto(roadmap); await seen(s, 'Đã xong'); await seen(s, 'Chưa mở'); await s.goto(`${roadmap}/progress`); await seen(s, 'Đã làm 2 lượt');
  step('notifications'); await btn(s, 'Thông báo, 2 chưa đọc').click(); await s.getByRole('dialog').getByRole('link', { name: /Bài học mới đã mở/ }).click(); await s.getByRole('heading', { name: 'Bài một' }).waitFor(); await btn(s, 'Thông báo, 1 chưa đọc').click(); await btn(s, 'Đọc tất cả').click(); await seen(s, 'Đã đánh dấu đọc tất cả.'); await s.getByRole('link', { name: 'Xem tất cả' }).click(); await s.getByRole('heading', { name: 'Thông báo', level: 1 }).waitFor();
  step('settings'); await s.getByRole('link', { name: 'Cài đặt' }).click(); await s.getByRole('radio', { name: 'Tối' }).check(); await seen(s, 'Đã lưu cài đặt.'); await s.reload(); await s.getByRole('radio', { name: 'Tối' }).waitFor(); check(await s.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'Giao diện tối không được giữ sau khi tải lại');
  step('teacher progress'); await t.goto(t.url().split('?')[0] + '?tab=students'); await t.getByRole('link', { name: STUDENT }).click(); await btn(t, /2 lượt/).click(); await btn(t, /^Xem lượt nộp/).first().click(); await seen(t, 'Học sinh chọn');
  step('revoke'); await a.goto(`${course}?tab=students`); await btn(a, `Thu hồi quyền: ${STUDENT}`).click(); await btn(a, 'Thu hồi quyền').last().click(); await seen(a, 'đã thu hồi.'); await a.getByLabel(/Gồm cả học sinh/).click(); await a.getByRole('group', { name: 'Tiến trình học sinh' }).getByText(STUDENT).waitFor();
  await s.goto(roadmap); await seen(s, 'Bạn không có quyền xem nội dung này');
  await btn(a, `Cấp quyền: ${STUDENT}`).click(); await a.waitForTimeout(500); await s.goto(roadmap); await seen(s, 'Đã xong');
  step('stats'); await a.goto(`${course}?tab=stats`); await seen(a, '1/1 học sinh');
  step('lock kills session'); await a.goto(`${WEB}/admin/users?q=${STUDENT}`); await btn(a, /^Khóa tài khoản/).click(); await btn(a, 'Khóa tài khoản').last().click(); await seen(a, 'Đã khóa tài khoản'); await s.getByRole('link', { name: 'Trang chủ' }).click(); await seen(s, 'Phiên đăng nhập đã hết hạn');
  await s.getByLabel('Email hoặc tên tài khoản').fill(`hs.${RUN}`); await s.getByLabel('Mật khẩu', { exact: true }).fill(PW); await btn(s, 'Đăng nhập').click(); await seen(s, /đã bị khóa/);
  step('last admin'); await a.goto(`${WEB}/admin/users?role=admin`); await btn(a, /^Khóa tài khoản/).first().click(); await btn(a, 'Khóa tài khoản').last().click(); await a.getByRole('alert').waitFor();
  step('reset password'); await a.goto(`${WEB}/admin/users?q=${TEACHER}`); await a.getByRole('link', { name: TEACHER }).click(); await btn(a, 'Đặt lại mật khẩu').click(); await a.getByLabel(/Mật khẩu mới/).fill('MatKhauMoi1'); await btn(a, 'Đặt lại mật khẩu').last().click(); await seen(a, 'Đã đặt lại mật khẩu'); await session(`gv.${RUN}`, 'MatKhauMoi1');
  step('landing'); const p = await browser.newPage({ ignoreHTTPSErrors: true }); await p.goto(`${E2E_LANDING_URL}/khoa-hoc?q=${CODE}`); await p.getByRole('link', { name: COURSE }).click(); await p.getByText('Đăng nhập để học').waitFor(); check(await p.locator('img').first().evaluate(async (i) => { await i.decode(); return i.naturalWidth; }), 'Ảnh khóa học công khai không hiển thị'); await p.getByRole('link', { name: 'Đăng nhập để học' }).click(); await p.waitForURL('**/app/login'); 
  console.log('\nAPI đã gọi:'); for (const [key, at] of [...apiCalls].sort()) console.log(' ', key, Number(key.slice(0, 3)) >= 400 ? `(${at})` : '');
  check(problems.length === 0, problems.join('\n'));
  console.log('E2E: đạt');
} catch (error) {
  console.error(`E2E: lỗi ở bước "${where}"\n${error.message.slice(0, 800)}`);
  process.exitCode = 1;
}
await browser.close();
