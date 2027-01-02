import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const {
  E2E_BASE_URL = 'http://localhost:5173',
  E2E_ADMIN_USER,
  E2E_ADMIN_PASSWORD,
  E2E_CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  E2E_SHOTS,
} = process.env;
if (!E2E_ADMIN_USER || !E2E_ADMIN_PASSWORD) {
  console.error('Thiếu E2E_ADMIN_USER hoặc E2E_ADMIN_PASSWORD.');
  process.exit(1);
}

const WEB = `${E2E_BASE_URL}/app`;
const PASSWORD = 'Mat-khau-e2e-1';
const RUN = Date.now().toString(36);
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const browser = await chromium.launch({ executablePath: E2E_CHROME });
const problems = [];
const results = [];
let current = 'Chuẩn bị';

const check = (ok, message) => {
  if (!ok) throw new Error(message);
};
const button = (page, name) => page.getByRole('button', { name });
const seen = (page, text) => page.getByText(text).first().waitFor();
const shot = (page, name) => E2E_SHOTS && page.screenshot({ path: `${E2E_SHOTS}/${name}.png`, fullPage: true });

async function newPage() {
  const context = await browser.newContext({ viewport: { width: 1024, height: 900 }, locale: 'vi-VN', ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (error) => problems.push(`[${current}] ${error.message}`));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()) && !message.text().startsWith('Failed to load resource')) problems.push(`[${current}] ${message.text()}`);
  });
  page.on('response', (response) => response.status() >= 500 && problems.push(`[${current}] ${response.status()} ${response.url()}`));
  return page;
}
async function fillLogin(page, user, password = PASSWORD) {
  await page.goto(`${WEB}/login`);
  await page.getByLabel('Email hoặc tên tài khoản').fill(user);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await button(page, 'Đăng nhập').click();
}
async function login(user, password) {
  const page = await newPage();
  await fillLogin(page, user, password);
  await button(page, 'Đăng xuất').waitFor();
  return page;
}
const call = (page, method, path, body) =>
  page.evaluate(
    async ([verb, url, data]) => {
      const response = await fetch(`/api/v1${url}`, { method: verb, headers: { 'Content-Type': 'application/json' }, body: data && JSON.stringify(data) });
      const text = await response.text();
      return { status: response.status, data: text ? JSON.parse(text).data : null };
    },
    [method, path, body],
  );
async function create(page, path, body) {
  const { status, data } = await call(page, 'POST', path, body);
  check(status < 300, `POST ${path} trả ${status}`);
  return data;
}

// Thao tác giao diện về lớp và cấp quyền. Đổi giao diện thì chỉ sửa selector trong các hàm này.
const at = (role, path) => `${WEB}/${role}${path}`;
const uiCourseTab = (page, courseId, tab) => page.goto(at('admin', `/courses/${courseId}?tab=${tab}`));
const uiPickType = (page, name) => page.getByRole('radio', { name, exact: true }).check();
async function uiGrant(page, student, classId) {
  await page.goto(at('admin', `/enrollments?q=${encodeURIComponent(student)}`));
  await button(page, `Cấp quyền: ${student}`).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(/^Lớp/).selectOption(classId);
  await button(dialog, 'Cấp quyền').click();
  await seen(page, 'đã cấp quyền.');
}
async function uiOpenLesson(page, classId, title) {
  await page.goto(at('teacher', `/classes/${classId}`));
  await button(page, `Mở bài ${title}`).click();
  await button(page.getByRole('alertdialog'), 'Mở bài').click();
  await seen(page, `Đã mở bài "${title}"`);
}
async function uiCloseLesson(page, courseId, classId, title) {
  await page.goto(at('admin', `/courses/${courseId}/classes/${classId}?tab=lessons`));
  await button(page, `Khóa bài: ${title}`).click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByText(/1 học sinh/).waitFor();
  await shot(page, 'close-lesson');
  await button(dialog, 'Khóa bài').click();
  await seen(page, `Đã khóa bài "${title}"`);
}
async function uiLessonHistory(page, courseId, title) {
  await uiCourseTab(page, courseId, 'lessons');
  await button(page, `Thao tác: ${title}`).click();
  await page.getByRole('menuitem', { name: 'Lịch sử mở, khóa' }).click();
  return page.getByRole('dialog');
}

async function feature(code, run) {
  current = code;
  try {
    await run();
    results.push([code, 'đạt']);
  } catch (error) {
    results.push([code, `LỖI: ${error.message.slice(0, 600)}`]);
  }
  console.log('-', ...results.at(-1));
}

const admin = await login(E2E_ADMIN_USER, E2E_ADMIN_PASSWORD);
const teacher = await create(admin, '/users', { fullName: `Cô Mở Rộng ${RUN}`, username: `gvx.${RUN}`, password: PASSWORD, role: 'teacher' });
const course = await create(admin, '/courses', { code: `MR-${RUN}`, name: `Khóa mở rộng ${RUN}`, status: 'active', isPublic: true });
const lesson = await create(admin, `/courses/${course.id}/lessons`, { title: 'Bài cảm biến' });
const bank = await create(admin, `/courses/${course.id}/lessons`, { title: 'Bài ngân hàng' });
await create(admin, `/courses/${course.id}/teachers`, { teacherId: teacher.id });
const CLASS = `Lớp mở rộng ${RUN}`;
const group = await create(admin, `/courses/${course.id}/classes`, { name: CLASS, status: 'active', teacherIds: [teacher.id] });
const teacherPage = await login(`gvx.${RUN}`);
const student = await newPage();
const NAME = `Em Mở Rộng ${RUN}`;
const question = (page, prompt) => page.locator('fieldset').filter({ hasText: prompt });
const review = (page, prompt) => page.locator('main ol > li').filter({ hasText: prompt });

await feature('M3.3 Tự đăng ký tài khoản', async () => {
  await student.goto(`${WEB}/login`);
  await student.getByRole('link', { name: /Đăng ký/ }).click();
  await student.waitForURL('**/register');
  await student.getByLabel(/Họ và tên/).fill(NAME);
  await student.getByLabel('Tên tài khoản').fill(`hsx.${RUN}`);
  await student.getByLabel(/^Mật khẩu/).first().fill(PASSWORD);
  await shot(student, 'register');
  await button(student, 'Đăng ký').click();
  await button(student, 'Đăng xuất').waitFor();
});

await feature('M7.2 Gửi yêu cầu đăng ký khóa học', async () => {
  await student.goto(at('student', `/courses/register?q=${course.name}`));
  await button(student, `Gửi yêu cầu học khóa ${course.name}`).click();
  await seen(student, 'Đã gửi yêu cầu học khóa');
  await shot(student, 'course-register');
  const blocked = await call(student, 'GET', `/courses/${course.id}`);
  check(blocked.status === 403, 'Gửi yêu cầu xong đã vào được khóa học');
  await uiGrant(admin, NAME, group.id);
  const granted = await call(student, 'GET', `/courses/${course.id}`);
  check(granted.status === 200, 'Đã cấp quyền mà chưa vào được khóa học');
  check(granted.data.class?.name === CLASS, 'Cấp quyền kèm lớp mà học sinh chưa có lớp');
});

await feature('M9.4 Dạng câu hỏi mới, có hình ảnh', async () => {
  await admin.goto(at('admin', `/lessons/${lesson.id}`));
  const open = async (type, prompt) => {
    await button(admin, 'Thêm câu hỏi').click();
    await uiPickType(admin, type);
    await admin.getByRole('textbox', { name: /^Câu hỏi/ }).fill(prompt);
    await admin.getByLabel('Giải thích đáp án').fill(`Giải thích cho ${prompt}`);
  };
  const save = async () => {
    await button(admin, 'Lưu câu hỏi').click();
    await admin.getByRole('dialog').waitFor({ state: 'detached' });
  };
  await open('Trắc nghiệm nhiều đáp án', 'Chọn cảm biến');
  await admin.getByLabel('Lựa chọn 1', { exact: true }).fill('Siêu âm');
  await admin.getByLabel('Lựa chọn 2', { exact: true }).fill('Hồng ngoại');
  await button(admin, 'Thêm lựa chọn').click();
  await admin.getByLabel('Lựa chọn 3', { exact: true }).fill('Bánh xe');
  await admin.getByLabel('Lựa chọn 1 là đáp án đúng').check();
  await admin.getByLabel('Lựa chọn 2 là đáp án đúng').check();
  await save();
  await open('Câu trả lời ngắn', 'Robot chạy bằng gì');
  await admin.getByLabel('Đáp án 1', { exact: true }).fill('Động cơ');
  await save();
  await open('Ghép nối', 'Ghép bộ phận');
  await admin.getByLabel('Vế trái 1').fill('Mắt');
  await admin.getByLabel('Vế phải 1').fill('Camera');
  await admin.getByLabel('Vế trái 2').fill('Não');
  await admin.getByLabel('Vế phải 2').fill('Bo mạch');
  await shot(admin, 'question-dialog');
  await button(admin, 'Lưu và thêm ảnh').click();
  await admin.getByRole('dialog').locator('input[type=file]').setInputFiles({ name: 'robot.png', mimeType: 'image/png', buffer: png });
  await seen(admin, 'Đã lưu ảnh câu hỏi.');
  await button(admin, 'Xong').click();

  await uiOpenLesson(teacherPage, group.id, 'Bài cảm biến');

  await student.goto(at('student', `/lessons/${lesson.id}`));
  await student.getByRole('link', { name: 'Làm ôn tập' }).click();
  await question(student, 'Chọn cảm biến').waitFor();
  const quiz = JSON.stringify((await call(student, 'GET', `/lessons/${lesson.id}/quiz`)).data);
  check(!/Động cơ|isCorrect|Giải thích|matchContent/.test(quiz), 'Đề ôn tập làm lộ đáp án');
  await question(student, 'Chọn cảm biến').getByRole('checkbox', { name: 'Siêu âm' }).check();
  await question(student, 'Robot chạy').getByRole('textbox').fill('  động   CƠ ');
  const pairs = question(student, 'Ghép bộ phận');
  check(await pairs.locator('img').evaluate(async (image) => { await image.decode(); return image.naturalWidth; }), 'Ảnh câu hỏi không hiển thị');
  await pairs.getByLabel('Mắt').selectOption({ label: 'Camera' });
  await pairs.getByLabel('Não').selectOption({ label: 'Bo mạch' });
  await shot(student, 'quiz');
  await button(student, 'Nộp bài').click();
  await seen(student, 'Đúng 2/3 câu');
  await review(student, 'Chọn cảm biến').getByText('Chưa đúng').waitFor();
  await review(student, 'Robot chạy').getByText('Đúng, +1 điểm').waitFor();
  await review(student, 'Ghép bộ phận').locator('img').waitFor();
});

await feature('M9.5 Giải thích đáp án', async () => {
  await review(student, 'Robot chạy').getByText('Giải thích cho Robot chạy bằng gì').waitFor();
  await shot(student, 'attempt');
});

await feature('M9.6 Giáo viên quản lý câu hỏi', async () => {
  const body = { type: 'true_false', prompt: 'Câu của cô', points: 1, options: [{ content: 'Đúng', isCorrect: true }, { content: 'Sai', isCorrect: false }] };
  await uiCourseTab(admin, course.id, 'teachers');
  check(await admin.getByLabel(`Cho phép ${teacher.fullName} soạn câu hỏi`).isChecked(), 'Giáo viên được phân công chưa có sẵn quyền soạn câu hỏi');
  await shot(admin, 'teachers');
  await teacherPage.goto(at('teacher', `/lessons/${lesson.id}`));
  await button(teacherPage, 'Thêm câu hỏi').click();
  await uiPickType(teacherPage, 'Đúng hoặc sai');
  await teacherPage.getByRole('textbox', { name: /^Câu hỏi/ }).fill('Câu của cô');
  await teacherPage.getByLabel('Lựa chọn 1 là đáp án đúng').check();
  await button(teacherPage, 'Lưu câu hỏi').click();
  await seen(teacherPage, 'Đã lưu câu hỏi.');
  await admin.getByLabel(`Cho phép ${teacher.fullName} soạn câu hỏi`).click();
  await seen(admin, 'Đã tắt quyền soạn câu hỏi');
  check((await call(teacherPage, 'POST', `/lessons/${lesson.id}/questions`, body)).status === 403, 'Đã tắt quyền mà giáo viên vẫn thêm được câu hỏi');
});

await feature('M9.8 Bốn dạng câu hỏi thêm, M9.9 chấm tự luận', async () => {
  const extra = await create(admin, `/courses/${course.id}/lessons`, { title: 'Bài tổng hợp' });
  await call(admin, 'PATCH', `/courses/${course.id}/teachers/${teacher.id}`, { canManageQuestions: true });
  await teacherPage.goto(at('teacher', `/lessons/${extra.id}`));
  const open = async (type, prompt) => {
    await button(teacherPage, 'Thêm câu hỏi').click();
    await uiPickType(teacherPage, type);
    await teacherPage.getByRole('textbox', { name: /^Câu hỏi/ }).fill(prompt);
  };
  const save = async (name) => {
    await shot(teacherPage, `question-${name}`);
    await button(teacherPage, 'Lưu câu hỏi').click();
    await teacherPage.getByRole('dialog').waitFor({ state: 'detached' });
  };
  await open('Điền vào chỗ trống', 'Robot có ___ bánh và ___ mắt');
  await teacherPage.getByLabel(/^Ô trống 1/).fill('hai | 2');
  await teacherPage.getByLabel(/^Ô trống 2/).fill('một');
  await save('fill-blank');
  const STEPS = ['Lắp khung', 'Nối dây', 'Chạy thử'];
  await open('Sắp xếp thứ tự', 'Xếp các bước lắp robot');
  for (const [index, text] of STEPS.entries()) await teacherPage.getByLabel(`Mục ${index + 1}`, { exact: true }).fill(text);
  await save('ordering');
  await open('Đúng hoặc sai nhiều ý', 'Chọn đúng hoặc sai');
  await teacherPage.getByLabel('Ý 1', { exact: true }).fill('Robot cần pin');
  await teacherPage.getByRole('radio', { name: 'Ý 1: Đúng' }).check();
  await teacherPage.getByLabel('Ý 2', { exact: true }).fill('Robot biết ăn');
  await teacherPage.getByRole('radio', { name: 'Ý 2: Sai' }).check();
  await save('statements');
  await open('Tự luận', 'Em hãy mô tả robot của em');
  await teacherPage.getByLabel(/^Điểm tối đa/).fill('10');
  await save('essay');

  await call(teacherPage, 'POST', `/classes/${group.id}/lessons/${extra.id}/open`);
  await student.goto(at('student', `/lessons/${extra.id}`));
  await student.getByRole('link', { name: 'Làm ôn tập' }).click();
  await student.getByLabel('Ô trống 1').fill('2');
  await student.getByLabel('Ô trống 2').fill('Một');
  const steps = question(student, 'Xếp các bước');
  const orderOf = async () => (await steps.locator('li').allInnerTexts()).map((text) => STEPS.findIndex((step) => text.includes(step)));
  for (const [target, step] of STEPS.entries()) {
    for (let at = (await orderOf()).indexOf(target); at > target; at -= 1) await button(steps, `Chuyển "${step}" lên`).click();
  }
  check((await orderOf()).join() === '0,1,2', 'Không xếp lại được các bước');
  await student.getByRole('radiogroup', { name: 'Robot cần pin' }).getByText('Đúng').click();
  await student.getByRole('radiogroup', { name: 'Robot biết ăn' }).getByText('Sai').click();
  await question(student, 'mô tả robot').getByRole('textbox').fill('Robot của em có hai bánh.\nRobot tránh được vật cản.');
  await shot(student, 'quiz-extra');
  await button(student, 'Nộp bài').click();
  await seen(student, 'Đúng 3/4 câu');
  await review(student, 'mô tả robot').getByText('Chờ chấm').waitFor();
  await shot(student, 'attempt-pending');

  await teacherPage.goto(at('teacher', ''));
  await teacherPage.getByRole('link', { name: /1 câu tự luận chờ chấm/ }).click();
  await shot(teacherPage, 'grading');
  await button(teacherPage, `Chấm bài: ${NAME}`).click();
  const dialog = teacherPage.getByRole('dialog');
  await dialog.getByText('Robot tránh được vật cản.').waitFor();
  await dialog.getByLabel(/^Điểm/).fill('8');
  await dialog.getByLabel('Nhận xét').fill('Mô tả rõ ràng, em thêm cảm biến nhé.');
  await shot(teacherPage, 'grading-dialog');
  await button(dialog, 'Lưu điểm').click();
  await seen(teacherPage, 'Không còn bài nào chờ chấm');

  await student.goto(at('student', '/notifications'));
  await student.getByText('Bài tự luận của em đã được chấm').first().click();
  await seen(student, 'Mô tả rõ ràng, em thêm cảm biến nhé.');
  await shot(student, 'attempt-graded');
});

await feature('M9.7 Ngân hàng câu hỏi', async () => {
  const options = [{ content: 'Đúng', isCorrect: true }, { content: 'Sai', isCorrect: false }];
  for (let index = 1; index <= 12; index += 1) await create(admin, `/lessons/${bank.id}/questions`, { type: 'true_false', prompt: `Câu kho ${index}.`, points: 1, options });
  await admin.goto(at('admin', `/lessons/${bank.id}`));
  await admin.getByLabel('Số câu mỗi lượt').fill('3');
  await button(admin, 'Lưu bài học').click();
  await seen(admin, 'Đã lưu bài học.');
  await create(teacherPage, `/classes/${group.id}/lessons/${bank.id}/open`);
  await call(student, 'GET', `/lessons/${bank.id}`);
  const prompts = async () => {
    await student.goto(at('student', `/lessons/${bank.id}/quiz`));
    await student.locator('fieldset').first().waitFor();
    return (await student.locator('fieldset').allInnerTexts()).map((text) => text.match(/Câu kho \d+/)[0]).join();
  };
  const seenQuizzes = new Set();
  for (let turn = 0; turn < 4; turn += 1) {
    const first = await prompts();
    check(first.split(',').length === 3, 'Đề không có đúng 3 câu');
    check((await prompts()) === first, 'Tải lại trang làm đổi đề');
    seenQuizzes.add(first);
    for (const radio of await student.getByRole('radio', { name: 'Đúng', exact: true }).all()) await radio.check();
    await button(student, 'Nộp bài').click();
    await seen(student, 'Đúng 3/3 câu');
  }
  check(seenQuizzes.size > 1, 'Bốn lượt làm đều ra cùng một đề');
});

await feature('M8.3 Khóa lại bài đã mở', async () => {
  await uiCloseLesson(admin, course.id, group.id, 'Bài cảm biến');
  for (const path of ['', '/quiz', '/attempts']) check((await call(student, 'GET', `/lessons/${lesson.id}${path}`)).status === 403, `Học sinh vẫn vào được ${path || 'bài'} sau khi khóa`);
  await student.goto(at('student', `/courses/${course.id}`));
  await seen(student, 'Đang khóa');
  check((await student.locator(`a[href*="${lesson.id}"]`).count()) === 0, 'Bài đang khóa vẫn có link');
  await shot(student, 'roadmap-locked');
  await student.goto(at('student', ''));
  await student.getByRole('heading', { level: 1 }).waitFor();
  const history = await uiLessonHistory(admin, course.id, 'Bài cảm biến');
  await history.getByRole('row').nth(2).waitFor();
  await uiOpenLesson(teacherPage, group.id, 'Bài cảm biến');
  const { data } = await call(student, 'GET', `/lessons/${lesson.id}/attempts`);
  check(data.length === 1, 'Khóa rồi mở lại làm mất lượt làm bài');
});

await feature('M13.6 Nhật ký thao tác', async () => {
  await admin.goto(at('admin', ''));
  await admin.getByRole('link', { name: 'Nhật ký' }).click();
  await admin.getByRole('heading', { name: 'Nhật ký', level: 1 }).waitFor();
  const { data } = await call(admin, 'GET', `/audit-logs?courseId=${course.id}&pageSize=50`);
  const count = (action) => data.filter((item) => item.action === action).length;
  const expected = { enrollment_granted: 1, teacher_assigned: 1, class_teacher_assigned: 1, question_permission_granted: 1, question_permission_revoked: 1, lesson_opened: 4, lesson_closed: 1 };
  for (const [action, total] of Object.entries(expected)) check(count(action) === total, `Nhật ký ${action}: ${count(action)}, cần ${total}`);
  await admin.getByLabel('Tìm theo tên').fill(NAME);
  await admin.getByRole('row').filter({ hasText: NAME }).waitFor();
  await shot(admin, 'audit-logs');
  check((await call(teacherPage, 'GET', '/audit-logs')).status === 403, 'Giáo viên xem được nhật ký');
});

await feature('M10.2 Xuất báo cáo CSV', async () => {
  for (const [tab, text] of [['students', NAME], ['stats', 'Bài cảm biến']]) {
    await uiCourseTab(admin, course.id, tab);
    const [download] = await Promise.all([admin.waitForEvent('download'), button(admin, 'Xuất CSV').click()]);
    const csv = await readFile(await download.path(), 'utf8');
    check(csv.startsWith('\uFEFF') && csv.includes(text), `Tệp CSV ${tab} thiếu dữ liệu hoặc sai mã hóa`);
    check(download.suggestedFilename().endsWith('.csv'), 'Tên tệp không có đuôi .csv');
  }
  await shot(admin, 'stats');
});

await feature('Quy tắc lớp học', async () => {
  const url = `/courses/${course.id}/classes`;
  const finished = await create(admin, url, { name: `Lớp đã xong ${RUN}`, status: 'finished', teacherIds: [teacher.id] });
  const empty = await create(admin, url, { name: `Lớp sắp mở ${RUN}` });
  check((await call(admin, 'POST', url, { name: CLASS })).status === 409, 'Tạo được hai lớp trùng tên trong một khóa');
  check((await call(teacherPage, 'POST', `/classes/${finished.id}/lessons/${lesson.id}/open`)).status === 409, 'Mở được bài cho lớp đã kết thúc');
  check((await call(teacherPage, 'GET', `/classes/${empty.id}`)).status === 403, 'Giáo viên xem được lớp mình không dạy');
  check((await call(student, 'GET', url)).status === 403, 'Học sinh xem được danh sách lớp');
  const [enrollment] = (await call(admin, 'GET', `/enrollments?classId=${group.id}`)).data;
  const setClass = (classId) => call(admin, 'PATCH', `/enrollments/${enrollment.id}`, { classId });
  check((await setClass(finished.id)).status === 400, 'Xếp được học sinh vào lớp đã kết thúc');
  check((await setClass(null)).status === 200, 'Không bỏ được lớp của học sinh');
  check((await call(student, 'GET', `/lessons/${lesson.id}`)).status === 403, 'Chưa xếp lớp mà học sinh vẫn vào được bài');
  check((await call(student, 'GET', `/courses/${course.id}`)).status === 200, 'Bỏ lớp làm học sinh mất quyền vào khóa');
  await setClass(group.id);
  check((await call(student, 'GET', `/lessons/${lesson.id}`)).status === 200, 'Xếp lại lớp mà học sinh chưa vào được bài đã mở');
  check((await call(admin, 'DELETE', `/classes/${group.id}`)).status === 409, 'Xóa được lớp đang có học sinh');
  check((await call(admin, 'DELETE', `/classes/${empty.id}`)).status === 204, 'Không xóa được lớp trống');
});

await feature('Lịch học theo lớp', async () => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  const shift = (days) => new Date(Date.parse(today) + days * 864e5).toISOString().slice(0, 10);
  const label = (day) => new RegExp(`${day.split('-').reverse().join('/')}, 1 buổi$`);
  const [origin, moved] = [shift(7), shift(8)];
  await call(admin, 'PATCH', `/classes/${group.id}`, { startDate: today });
  await admin.goto(at('admin', `/courses/${course.id}/classes/${group.id}?tab=schedule&date=${origin}`));
  await button(admin, 'Đặt giờ học').click();
  const weekly = admin.getByRole('dialog');
  await weekly.getByLabel('Ngày').selectOption(String(new Date(origin).getUTCDay() || 7));
  await button(weekly, 'Lưu giờ học').click();
  await seen(admin, 'Đã lưu giờ học mỗi tuần.');
  await button(admin, label(origin)).waitFor();

  await button(admin, /^Thao tác: buổi/).click();
  await admin.getByRole('menuitem', { name: 'Đổi buổi' }).click();
  await admin.getByLabel(/^Ngày học mới/).fill(moved);
  await admin.getByLabel('Ghi chú').fill('Đổi phòng máy');
  await button(admin, 'Lưu buổi mới').click();
  await seen(admin, 'Đã đổi buổi học.');
  await button(admin, label(moved)).waitFor();

  for (const [page, role] of [[teacherPage, 'teacher'], [student, 'student']]) {
    await page.goto(at(role, `/calendar?date=${moved}`));
    await button(page, label(moved)).waitFor();
    await seen(page, 'Đã dời');
    await seen(page, 'Đổi phòng máy');
    await shot(page, `calendar-${role}`);
    check((await call(page, 'PUT', `/classes/${group.id}/schedule`, { slots: [] })).status === 403, 'Không phải Admin mà sửa được lịch');
  }
});

await feature('Chuyển khóa khi đang chờ duyệt', async () => {
  const from = await create(admin, '/courses', { code: `MR1-${RUN}`, name: `Khóa đang chờ ${RUN}`, status: 'active' });
  const to = await create(admin, '/courses', { code: `MR2-${RUN}`, name: `Khóa chuyển đến ${RUN}`, status: 'active' });
  const { id: studentId } = (await call(student, 'GET', '/me')).data;
  const waiting = await create(admin, '/enrollments', { studentId, courseId: from.id });
  const moved = await create(admin, `/enrollments/${waiting.id}/transfer`, { courseId: to.id });
  check(moved.status === 'pending' && moved.grantedAt === null, 'Chuyển đăng ký đang chờ lại thành được cấp quyền');
  const own = (await call(student, 'GET', '/me/enrollments')).data.find((item) => item.id === waiting.id);
  check(own.status === 'cancelled' && own.transferredTo?.id === to.id, 'Đăng ký cũ chưa hủy hoặc thiếu khóa đã chuyển đến');
  check((await call(student, 'GET', `/courses/${to.id}`)).status === 403, 'Đăng ký đang chờ mà đã vào được khóa mới');
  check((await call(admin, 'POST', `/enrollments/${moved.id}/transfer`, { courseId: course.id })).status === 409, 'Chuyển được sang khóa đang học');
});

await feature('N21 Sáng, tối và tiếng Việt, tiếng Anh', async () => {
  const username = `ngonngu-${RUN}`;
  await create(admin, '/users', { fullName: 'Học Sinh Ngôn Ngữ', username, password: PASSWORD, role: 'student' });
  const page = await newPage();
  const themeOf = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.goto(`${WEB}/login`);
  await button(page, 'English').click();
  await page.getByRole('heading', { name: 'Log in' }).waitFor();
  await button(page, 'Switch between light and dark').click();
  check((await themeOf()) === 'dark', 'Nút sáng/tối không đổi giao diện');
  await page.getByLabel('Email or username').fill(username);
  await page.getByLabel('Password', { exact: true }).fill('sai-mat-khau');
  await button(page, 'Log in').click();
  await seen(page, 'The account or password is not correct.');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await button(page, 'Log in').click();
  await button(page, 'Log out').waitFor();
  await page.waitForLoadState('networkidle');
  const { settings } = (await call(page, 'GET', '/me')).data;
  check(settings.theme === 'dark' && settings.language === 'en', 'Lựa chọn lúc chưa đăng nhập không lưu vào tài khoản');
  await shot(page, 'student-en-dark');

  const other = await newPage();
  await fillLogin(other, username);
  await button(other, 'Log out').waitFor();
  check((await other.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'Máy khác không theo cài đặt của tài khoản');
  await button(other, 'Tiếng Việt').click();
  await button(other, 'Đăng xuất').waitFor();
});

await feature('N22 Sửa bản tiếng Anh của trang giới thiệu', async () => {
  const slogan = `Khẩu hiệu ${RUN}`;
  const original = (await call(admin, 'GET', '/site-content')).data;
  await admin.goto(at('admin', '/site?tab=general'));
  await admin.getByLabel(/^Giới thiệu ngắn ở cuối trang/).fill(slogan);
  await button(admin, 'Lưu thay đổi').click();
  await seen(admin, /^Đã lưu Thông tin chung/);
  await admin.getByRole('link', { name: /^English/ }).click();
  await admin.getByLabel(slogan).fill(`Slogan ${RUN}`);
  await button(admin, 'Lưu bản tiếng Anh').click();
  await seen(admin, /^Đã lưu bản tiếng Anh/);
  await shot(admin, 'site-english');
  const site = (await call(admin, 'GET', '/public/site-content')).data;
  check(site['general:en'][slogan] === `Slogan ${RUN}`, 'Bản tiếng Anh chưa công khai');
  if (!original.some(({ key }) => key.startsWith('general'))) await call(admin, 'DELETE', '/site-content/general');
});

await browser.close();
const failed = results.filter(([, result]) => result !== 'đạt');
if (problems.length) console.error(`Lỗi trên trình duyệt:\n${problems.join('\n')}`);
console.log(failed.length || problems.length ? 'E2E mở rộng: LỖI' : 'E2E mở rộng: đạt');
process.exitCode = failed.length || problems.length ? 1 : 0;
