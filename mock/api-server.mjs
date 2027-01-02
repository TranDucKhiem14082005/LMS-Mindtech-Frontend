// API giả lập theo docs/02-ky-thuat/api-contract.md, chỉ dùng khi dev hoặc test giao diện.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_PORT ?? 4010);
const PASSWORD = 'matkhau123';
const MAX_BODY = 60 * 1024 * 1024;
const now = () => new Date().toISOString();
const daysAgo = (days) => new Date(Date.now() - days * 864e5).toISOString();

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}
const notFound = () => new HttpError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
const forbidden = () => new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
const invalid = (field, message) => new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', [{ field, message }]);
const conflict = (message) => new HttpError(409, 'CONFLICT', message);
const inUse = (message) => new HttpError(409, 'IN_USE', message);

const db = { users: [], programs: [], courses: [], classes: [], audits: [], lessons: [], assets: [], questions: [], teachers: [], enrollments: [], consultations: [], notifications: [], views: new Map(), completed: new Map(), attempts: [], sessions: new Map(), files: new Map(), site: new Map() };

function addUser(role, fullName, username, email = null, days = 10) {
  const user = { id: randomUUID(), fullName, email, username, role, status: 'active', phone: null, hasAvatar: false, createdAt: daysAgo(days), updatedAt: daysAgo(days), password: PASSWORD };
  db.users.push(user);
  return user;
}
function addProgram(name, description = '') {
  const program = { id: randomUUID(), name, description, position: Math.max(0, ...db.programs.map(({ position }) => position)) + 1 };
  db.programs.push(program);
  return program;
}
const nextPosition = (programId) => Math.max(0, ...db.courses.filter((course) => course.programId === programId).map(({ position }) => position)) + 1;
function addCourse(code, name, extra = {}) {
  const course = { id: randomUUID(), code, name, programId: null, level: null, gradeFrom: null, gradeTo: null, previousId: null, description: `${name} là khóa học mẫu dùng để kiểm tra giao diện.`, objectives: '', audience: '', prerequisites: '', overview: '', sessionCount: null, sessionMinutes: null, curriculum: null, status: 'active', isPublic: true, hasThumbnail: false, createdAt: daysAgo(30 - db.courses.length), updatedAt: daysAgo(5), ...extra };
  course.position = nextPosition(course.programId);
  db.courses.push(course);
  return course;
}
function addClass(course, name, extra = {}) {
  const item = { id: randomUUID(), courseId: course.id, name, status: 'upcoming', startDate: null, endDate: null, note: '', teacherIds: [], slots: [], changes: [], openings: new Map(), createdAt: now(), ...extra };
  db.classes.push(item);
  return item;
}
function addLesson(course, title, extra = {}) {
  const position = db.lessons.filter(({ courseId }) => courseId === course.id).length + 1;
  const lesson = { id: randomUUID(), courseId: course.id, title, position, content: '', practiceGuide: '', isActive: true, completeOnView: false, quizQuestionCount: null, ...extra };
  db.lessons.push(lesson);
  return lesson;
}
function addQuestion(lesson, type, prompt, points, contents, correct, isActive = true) {
  const position = db.questions.filter(({ lessonId }) => lessonId === lesson.id).length + 1;
  const options = contents.map((content, index) => ({ id: randomUUID(), content, isCorrect: index === correct, position: index + 1 }));
  const question = { id: randomUUID(), lessonId: lesson.id, type, prompt, points, position, isActive, options };
  db.questions.push(question);
  return question;
}

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkMPxfDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

function seed() {
  addUser('admin', 'Quản Trị Viên', 'admin', 'admin@example.com', 60);
  const teacher = addUser('teacher', 'Nguyễn Thị Giáo Viên', 'giaovien', 'giaovien@example.com', 50);
  const helper = addUser('teacher', 'Trần Văn Hướng Dẫn', 'huongdan', null, 40);
  const student = addUser('student', 'Lê Minh Học Sinh', 'hocsinh', null, 30);
  const names = ['Phạm Gia Bảo', 'Võ Ngọc Ánh', 'Đặng Quốc Khánh', 'Bùi Thảo Nguyên', 'Hoàng Đức Trí', 'Ngô Khánh Linh'];
  const others = Array.from({ length: 24 }, (_, index) => addUser('student', index < 6 ? names[index] : `${names[index % 6]} ${index}`, `hocsinh${index + 1}`, index % 3 ? null : `hocsinh${index + 1}@example.com`, 20 - (index % 15)));
  db.users.at(-1).status = 'locked';

  const digital = addProgram('Digital Fluency', 'Kỹ năng số nền tảng.').id;
  const coding = addProgram('Lập trình').id;
  const robotics = addProgram('Robotics & IoT').id;
  addProgram('Ứng dụng số');
  addCourse('DF6', 'Digital Fluency 6', { programId: digital, level: 'basic', gradeFrom: 6, gradeTo: 6 });
  addCourse('DF7', 'Digital Fluency 7', { programId: digital, level: 'intermediate', gradeFrom: 7, gradeTo: 7, status: 'draft', isPublic: false });
  const scratch = addCourse('SCRATCH-CB', 'Scratch Cơ bản', { programId: coding, level: 'basic', gradeFrom: 4 });
  addCourse('SCRATCH-AI', 'Scratch AI', { programId: coding, level: 'intermediate', gradeFrom: 4, previousId: scratch.id });
  const beta = addCourse('RBS', 'Robotics Beta Set', { programId: robotics, level: 'basic', gradeFrom: 4, gradeTo: 5, objectives: 'Lắp ráp robot cơ bản.\nHiểu động cơ và cảm biến.', audience: 'Học sinh tiểu học', prerequisites: 'Không yêu cầu', overview: 'Mỗi bài gồm phần học, thực hành và ôn tập.', sessionCount: 17, sessionMinutes: 90, curriculum: {
    outcomes: ['Lắp ráp và lập trình được các mô hình robot cơ bản bằng lệnh kéo thả.', 'Điều khiển được motor, double motor, màn hình hiển thị và âm thanh.'],
    modules: [
      { fromSession: 1, toSession: 1, title: 'Làm quen Beta Set', content: 'C6-RCU, bộ phận kit, bật/tắt, cổng kết nối.', output: 'Robot chào hỏi hiển thị tên trên màn hình.' },
      { fromSession: 2, toSession: 17, title: 'Tracker & Tổng kết dự án', content: 'Đèn chạy, nhạc cụ, xe dò line.', output: 'Trình bày dự án cuối khóa.' },
    ],
    foundation: 'Lắp ráp robot, lập trình khối.',
    nextSteps: 'Robotics Betaset nâng cao.',
  } });
  const alpha = addCourse('RAA', 'Robotics Alpha A', { programId: robotics });
  addCourse('RSM', 'RoboSim', { programId: robotics, level: 'basic', gradeFrom: 6, status: 'inactive' });
  addCourse('INT', 'Intelli');

  const first = addLesson(beta, 'Làm quen với bộ Robotics', {
    content: '# Bộ Robotics có gì?\n\nTrong hộp có **khối lắp ráp**, *động cơ* và cảm biến.\n\n- Khối thẳng và khối góc\n- Bánh xe\n- Bộ điều khiển\n\n> Kiểm tra đủ chi tiết trước khi lắp.\n\n| Chi tiết | Số lượng |\n|---|---|\n| Động cơ | 2 |\n| Cảm biến | 1 |\n\n<script>window.__xss = true</script>\n\n[Liên kết xấu](javascript:alert(1)) và [liên kết tốt](https://example.com)',
    practiceGuide: '1. Xếp chi tiết theo màu.\n2. Lắp khung xe.\n3. Nhờ giáo viên kiểm tra.',
  });
  const second = addLesson(beta, 'Động cơ và chuyển động', { content: '## Động cơ quay thế nào?\n\nĐộng cơ biến điện thành chuyển động.' });
  const third = addLesson(beta, 'Cảm biến khoảng cách', { completeOnView: true, content: 'Cảm biến giúp robot "nhìn" thấy vật cản.' });
  const fourth = addLesson(beta, 'Robot tránh vật cản', { content: 'Bài này lớp đang học chưa mở.' });
  const fifth = addLesson(beta, 'Lập trình robot đi theo đường kẻ và quay về điểm xuất phát');
  addLesson(beta, 'Dự án cuối khóa');
  addLesson(beta, 'Bài nháp đang soạn', { isActive: false });
  const hello = addLesson(alpha, 'Robot đầu tiên của em', { content: 'Chào mừng em!' });
  addLesson(alpha, 'Bánh răng');
  addLesson(scratch, 'Làm quen với Scratch');

  const day = (days) => daysAgo(days).slice(0, 10);
  const slotOf = (weekday, startTime, endTime) => ({ weekday, startTime, endTime });
  const openings = (user, ...pairs) => new Map(pairs.map(([lesson, days]) => [lesson.id, { openedAt: daysAgo(days), openedBy: pick(user, ['id', 'fullName']) }]));
  const ended = addClass(beta, 'RBS-K1', { status: 'finished', startDate: day(120), endDate: day(30), teacherIds: [teacher.id], openings: openings(teacher, [first, 118], [second, 111], [third, 104], [fourth, 97], [fifth, 90]), createdAt: daysAgo(125) });
  const main = addClass(beta, 'RBS-K2', { status: 'active', startDate: day(12), endDate: day(-60), note: 'Phòng 2', slots: [slotOf(3, '18:00', '19:30'), slotOf(6, '14:30', '16:00')], teacherIds: [teacher.id], openings: openings(teacher, [first, 9], [second, 3], [third, 1]), createdAt: daysAgo(20) });
  const evening = addClass(beta, 'RBS-K3', { status: 'active', startDate: day(5), slots: [slotOf(7, '08:30', '10:00')], teacherIds: [helper.id], openings: openings(helper, [first, 4]), createdAt: daysAgo(15) });
  addClass(beta, 'RBS-K4', { startDate: day(-14), createdAt: daysAgo(2) });
  const alphaClass = addClass(alpha, 'RAA-K1', { status: 'active', startDate: day(10), slots: [slotOf(6, '08:30', '10:00')], teacherIds: [teacher.id, helper.id], openings: openings(teacher, [hello, 2]), createdAt: daysAgo(14) });

  const questions = [
    addQuestion(first, 'single_choice', 'Bộ phận nào giúp robot di chuyển?', 5, ['Cảm biến', 'Động cơ', 'Vỏ hộp', 'Sách hướng dẫn'], 1),
    addQuestion(first, 'true_false', 'Cảm biến giúp robot nhận biết môi trường xung quanh.', 3, ['Đúng', 'Sai'], 0),
    addQuestion(first, 'single_choice', 'Trước khi lắp robot, em nên làm gì?', 2, ['Kiểm tra đủ chi tiết', 'Bật nguồn ngay'], 0),
  ];
  addQuestion(first, 'true_false', 'Câu hỏi cũ đã ngừng dùng.', 1, ['Đúng', 'Sai'], 0, false);
  addQuestion(second, 'single_choice', 'Động cơ biến điện thành gì?', 10, ['Ánh sáng', 'Chuyển động', 'Âm thanh'], 1);
  addQuestion(fifth, 'true_false', 'Robot có thể đi theo đường kẻ.', 1, ['Đúng', 'Sai'], 0);

  const addAsset = (data, body) => {
    const asset = { id: randomUUID(), lessonId: first.id, mime: null, size: null, externalUrl: null, ...data };
    db.assets.push(asset);
    if (body) db.files.set(asset.id, body);
  };
  addAsset({ type: 'image', name: 'Sơ đồ lắp ráp', mime: 'image/png', size: PNG.length }, PNG);
  addAsset({ type: 'video_link', name: 'Video giới thiệu', externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
  addAsset({ type: 'video_link', name: 'Video trên trang khác', externalUrl: 'https://example.com/video' });
  addAsset({ type: 'document', name: 'Phiếu thực hành.pdf', mime: 'application/pdf', size: 245760 }, Buffer.from('%PDF-1.4\n'));

  for (const [course, user] of [[beta, teacher], [beta, helper], [alpha, teacher], [alpha, helper], [scratch, teacher]]) db.teachers.push({ courseId: course.id, teacherId: user.id, grantedAt: daysAgo(12), canManageQuestions: false });
  const enroll = (user, course, status, days, extra = {}) => db.enrollments.push({ id: randomUUID(), studentId: user.id, courseId: course.id, classId: null, transferredToId: null, status, grantedAt: ['granted', 'revoked'].includes(status) ? daysAgo(days) : null, revokedAt: status === 'revoked' ? daysAgo(1) : null, createdAt: daysAgo(days), updatedAt: daysAgo(days), ...extra });
  const classAt = (index) => (index < 9 ? main : index < 14 ? evening : index < 17 ? ended : null);
  enroll(student, beta, 'granted', 11, { classId: main.id });
  enroll(student, alpha, 'granted', 11, { classId: alphaClass.id });
  others.forEach((user, index) => enroll(user, beta, index < 21 ? 'granted' : ['pending', 'confirmed', 'revoked'][index - 21], 10 - (index % 9), { classId: classAt(index)?.id ?? null }));
  enroll(others[0], alpha, 'rejected', 4);
  enroll(others[1], scratch, 'revoked', 25, { transferredToId: beta.id });
  addConsultation({ parentName: 'Phụ huynh mẫu', studentName: 'Học sinh mẫu', phone: '0900000000', courseId: beta.id });

  const attempt = (user, picks, days) => submit(user, first, questions.map((question, index) => ({ questionId: question.id, optionId: question.options[picks[index]].id })), daysAgo(days));
  for (const [index, user] of [student, ...others.slice(0, 9), ...others.slice(14, 17)].entries()) {
    db.views.set(`${user.id}:${first.id}`, daysAgo(8));
    attempt(user, [index % 2, 0, index % 2], 7);
    if (index % 3 === 0) attempt(user, [1, 0, 0], 5);
  }
  notify('course_granted', [student.id, teacher.id], beta, { days: 11 });
  db.notifications.forEach((item) => { item.readAt = daysAgo(10); });
  notify('lesson_opened', [student.id], beta, { lesson: second, days: 3 });
  notify('content_added', [student.id], beta, { lesson: first, days: 1 });
  notify('lesson_completed', [teacher.id], beta, { lesson: first, actor: student, days: 7 });
}

const activeLessons = (courseId) => db.lessons.filter((lesson) => lesson.courseId === courseId && lesson.isActive).sort((a, b) => a.position - b.position);
const activeQuestions = (lessonId) => db.questions.filter((question) => question.lessonId === lessonId && question.isActive).sort((a, b) => a.position - b.position);
// classIds: null là mọi học sinh của khóa, kể cả chưa xếp lớp.
const grantedStudents = (courseId, classIds = null) => db.enrollments.filter((item) => item.courseId === courseId && item.status === 'granted' && (!classIds || classIds.includes(item.classId))).map(({ studentId }) => studentId);
const enrollmentOf = (studentId, courseId) => db.enrollments.find((item) => item.studentId === studentId && item.courseId === courseId);
const classById = (id) => db.classes.find((item) => item.id === id);
const openingFor = (studentId, lesson) => classById(enrollmentOf(studentId, lesson.courseId)?.classId)?.openings.get(lesson.id);
const attemptsOf = (studentId, lessonId) => db.attempts.filter((item) => item.studentId === studentId && item.lessonId === lessonId).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
const ratio = ({ score, maxScore }) => score / maxScore;
const bestOf = (studentId, lessonId) => attemptsOf(studentId, lessonId).reduce((best, item) => (!best || ratio(item) > ratio(best) ? item : best), null);
const average = (values) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);
const pick = (object, keys) => Object.fromEntries(keys.map((key) => [key, object[key]]));

function completedAt(studentId, lesson) {
  const key = `${studentId}:${lesson.id}`;
  if (db.completed.has(key)) return db.completed.get(key);
  if (lesson.completeOnView && activeQuestions(lesson.id).length === 0) return db.views.get(key) ?? null;
  return null;
}
const statusOf = (studentId, lesson) => (completedAt(studentId, lesson) ? 'completed' : openingFor(studentId, lesson) ? 'open' : 'locked');
const toPercent = (done, total) => (!total ? 0 : done >= total ? 100 : Math.min(99, Math.round((done / total) * 100)));
function summaryOf(studentId, courseId) {
  const lessons = activeLessons(courseId);
  const completedLessons = lessons.filter((lesson) => completedAt(studentId, lesson)).length;
  return { totalLessons: lessons.length, openedLessons: lessons.filter((lesson) => openingFor(studentId, lesson)).length, completedLessons, completionPercent: toPercent(completedLessons, lessons.length) };
}
function averagesOf(courseId, studentIds) {
  const lessons = activeLessons(courseId);
  const completed = studentIds.reduce((sum, id) => sum + summaryOf(id, courseId).completedLessons, 0);
  const best = studentIds.flatMap((id) => lessons.map((lesson) => bestOf(id, lesson.id))).filter(Boolean);
  return { averageCompletionPercent: toPercent(completed, studentIds.length * lessons.length), averageBestPercent: average(best.map((item) => ratio(item) * 100)) };
}
function averageBest(studentId, courseId) {
  return average(activeLessons(courseId).map(({ id }) => bestOf(studentId, id)).filter(Boolean).map((item) => ratio(item) * 100));
}

const DEFAULT_SETTINGS = { theme: 'light', textSize: 'normal', reduceMotion: false, mutedNotifications: [] };
const toUser = ({ password, settings, ...user }) => user;
const toSelf = (user) => ({ ...toUser(user), settings: { ...DEFAULT_SETTINGS, ...user.settings } });
function notify(type, userIds, course, { lesson = null, actor = null, days = 0 } = {}) {
  for (const userId of userIds) {
    if (db.users.find(({ id }) => id === userId).settings?.mutedNotifications?.includes(type)) continue;
    db.notifications.push({ id: randomUUID(), userId, type, course: pick(course, ['id', 'name']), lesson: lesson && pick(lesson, ['id', 'title']), actor: actor && pick(actor, ['id', 'fullName']), readAt: null, createdAt: daysAgo(days) });
  }
}
const toNotification = ({ userId, ...item }) => item;
const dropWhere = (key, test) => { db[key] = db[key].filter((item) => !test(item)); };
const toPerson = (id) => pick(db.users.find((user) => user.id === id), ['id', 'fullName', 'email', 'username']);
const PUBLIC_KEYS = ['id', 'code', 'name', 'level', 'gradeFrom', 'gradeTo', 'description', 'objectives', 'audience', 'prerequisites', 'overview', 'sessionCount', 'sessionMinutes', 'curriculum', 'hasThumbnail'];
const programOf = (course) => db.programs.find(({ id }) => id === course.programId);
const toPublicCourse = (course) => ({ ...pick(course, PUBLIC_KEYS), category: programOf(course)?.name ?? null, lessonCount: activeLessons(course.id).length });
const courseRef = (courseId) => {
  const course = db.courses.find(({ id }) => id === courseId);
  return course ? pick(course, ['id', 'code', 'name']) : null;
};
const classRef = (id) => (id ? pick(classById(id), ['id', 'name', 'status']) : null);
function studentClass(studentId, courseId) {
  const item = classById(enrollmentOf(studentId, courseId)?.classId);
  return item ? { ...pick(item, ['name', 'status']), teachers: item.teacherIds.map((id) => toPerson(id).fullName) } : null;
}
const byProgram = (a, b) => (programOf(a)?.position ?? Infinity) - (programOf(b)?.position ?? Infinity) || a.position - b.position;
const orderedCourses = () => [...db.courses].sort((a, b) => byProgram(a, b) || a.name.localeCompare(b.name, 'vi'));

const isAssigned = (user, courseId) => db.teachers.some((item) => item.courseId === courseId && item.teacherId === user.id);
const canManage = (user, courseId) => user.role === 'admin' || db.teachers.some((item) => item.courseId === courseId && item.teacherId === user.id && item.canManageQuestions);
const teaches = (user, item) => user.role === 'admin' || (user.role === 'teacher' && item.teacherIds.includes(user.id) && isAssigned(user, item.courseId));
const CLASS_RANK = { active: 0, upcoming: 1, finished: 2 };
const visibleClasses = (user, courseId) =>
  db.classes
    .filter((item) => (!courseId || item.courseId === courseId) && teaches(user, item))
    .sort((a, b) => CLASS_RANK[a.status] - CLASS_RANK[b.status] || (b.startDate ?? '').localeCompare(a.startDate ?? '') || a.name.localeCompare(b.name, 'vi'));

function toCourse(course, user) {
  const base = { ...course, program: course.programId ? pick(programOf(course), ['id', 'name']) : null, category: programOf(course)?.name ?? null, previous: courseRef(course.previousId), lessonCount: activeLessons(course.id).length };
  if (user.role === 'student') {
    const progress = summaryOf(user.id, course.id);
    return { ...base, openedLessonCount: progress.openedLessons, progress, class: studentClass(user.id, course.id) };
  }
  const classes = visibleClasses(user, course.id);
  const isTeacher = user.role === 'teacher';
  return {
    ...base,
    studentCount: grantedStudents(course.id, isTeacher ? classes.map(({ id }) => id) : null).length,
    classCount: classes.length,
    activeClassCount: classes.filter(({ status }) => status === 'active').length,
    classesWithoutTeacher: classes.filter((item) => item.status !== 'finished' && item.teacherIds.length === 0).length,
    unassignedCount: isTeacher ? 0 : grantedStudents(course.id, [null]).length,
    ...(isTeacher && { canManageQuestions: canManage(user, course.id) }),
  };
}
function toClass(item) {
  const lessons = activeLessons(item.courseId);
  const students = grantedStudents(item.courseId, [item.id]);
  return {
    ...pick(item, ['id', 'name', 'status', 'startDate', 'endDate', 'note', 'createdAt']),
    course: pick(db.courses.find(({ id }) => id === item.courseId), ['id', 'code', 'name', 'status']),
    teachers: item.teacherIds.map(toPerson),
    weeklySlots: item.slots,
    lessonCount: lessons.length,
    openedLessonCount: lessons.filter(({ id }) => item.openings.has(id)).length,
    studentCount: students.length,
    ...averagesOf(item.courseId, students),
  };
}
function toLessonItem(lesson, user, classId) {
  const base = { ...pick(lesson, ['id', 'courseId', 'title', 'position']), hasQuiz: activeQuestions(lesson.id).length > 0 };
  if (user.role === 'student') {
    const opening = openingFor(user.id, lesson);
    return { ...base, isOpen: Boolean(opening), openedAt: opening?.openedAt ?? null, status: statusOf(user.id, lesson), completedAt: completedAt(user.id, lesson) };
  }
  const openIn = visibleClasses(user, lesson.courseId).filter(({ id, openings: map }) => (!classId || id === classId) && map.has(lesson.id));
  const openings = openIn.map((item) => item.openings.get(lesson.id));
  const { openedAt = null, openedBy = null } = (classId && openings[0]) || {};
  return { ...base, isOpen: openings.length > 0, openedAt, openedBy, openClassCount: openings.length, openActiveClassCount: openIn.filter(({ status }) => status === 'active').length, ...pick(lesson, ['isActive', 'completeOnView', 'quizQuestionCount']) };
}
const toAsset = ({ lessonId, ...asset }) => asset;
const toLesson = (lesson, user) => ({
  ...toLessonItem(lesson, user), ...pick(lesson, ['content', 'practiceGuide']),
  assets: db.assets.filter(({ lessonId }) => lessonId === lesson.id).map(toAsset), courseName: courseRef(lesson.courseId).name,
  ...(user.role !== 'student' && {
    canManageQuestions: canManage(user, lesson.courseId),
    classes: visibleClasses(user, lesson.courseId).map((item) => {
      const { openedAt = null, openedBy = null } = item.openings.get(lesson.id) ?? {};
      return { ...classRef(item.id), isOpen: Boolean(openedAt), openedAt, openedBy };
    }),
  }),
});
const toEnrollment = ({ studentId, courseId, classId, transferredToId, ...item }) => ({ ...item, student: toPerson(studentId), course: courseRef(courseId), class: classRef(classId), transferredTo: courseRef(transferredToId) });
const nameRef = (rows, id, key) => {
  const row = id && rows.find((item) => item.id === id);
  return row ? pick(row, ['id', key]) : null;
};
const audit = (action, actor, { courseId, lessonId, classId, targetId }) =>
  db.audits.push({ id: randomUUID(), action, actor: pick(actor, ['id', 'fullName']), course: nameRef(db.courses, courseId, 'name'), lesson: nameRef(db.lessons, lessonId, 'title'), class: nameRef(db.classes, classId, 'name'), target: nameRef(db.users, targetId, 'fullName'), createdAt: now() });
const toAttempt = (attempt) => attempt && pick(attempt, ['id', 'score', 'maxScore', 'correctCount', 'totalCount', 'pendingCount', 'submittedAt']);
const toAttemptDetail = (attempt) => ({ ...toAttempt(attempt), lessonId: attempt.lessonId, lessonCompleted: Boolean(completedAt(attempt.studentId, db.lessons.find(({ id }) => id === attempt.lessonId))), answers: attempt.answers });

const sameText = (accepted, text) => accepted.some((answer) => answer.trim().toLowerCase() === text.trim().toLowerCase());
function gradeAnswer(type, options, answer) {
  const plain = options.map((option) => pick(option, ['id', 'content']));
  const correctOptionIds = options.filter(({ isCorrect }) => isCorrect).map(({ id }) => id);
  if (type === 'essay') return { text: answer.text, isCorrect: null };
  if (type === 'short_answer') return { text: answer.text, acceptedAnswers: options.map(({ content }) => content), isCorrect: sameText(options.map(({ content }) => content), answer.text) };
  if (type === 'multiple_choice') return { options: plain, selectedOptionIds: answer.optionIds, correctOptionIds, isCorrect: answer.optionIds.length === correctOptionIds.length && correctOptionIds.every((id) => answer.optionIds.includes(id)) };
  if (type === 'matching') {
    const pairs = options.map(({ id, content, matchContent }) => ({ content, correct: matchContent, selected: options.find((option) => option.id === answer.pairs.find(({ optionId }) => optionId === id).matchId).matchContent }));
    return { pairs, isCorrect: pairs.every(({ selected, correct }) => selected === correct) };
  }
  if (type === 'fill_blank') {
    const blanks = options.map(({ id, content }) => {
      const accepted = content.split('|').map((part) => part.trim());
      const selected = answer.blanks.find(({ optionId }) => optionId === id).text;
      return { selected, accepted, isCorrect: sameText(accepted, selected) };
    });
    return { blanks, isCorrect: blanks.every(({ isCorrect }) => isCorrect) };
  }
  if (type === 'ordering') {
    const ordering = options.map(({ content }, index) => ({ correct: content, selected: options.find(({ id }) => id === answer.optionIds[index]).content }));
    return { ordering, isCorrect: ordering.every(({ selected, correct }) => selected === correct) };
  }
  if (type === 'true_false_group') {
    const statements = options.map(({ id, content, isCorrect }) => ({ content, correct: Boolean(isCorrect), selected: answer.statements.find(({ optionId }) => optionId === id).isTrue }));
    return { statements, isCorrect: statements.every(({ selected, correct }) => selected === correct) };
  }
  return { options: plain, selectedOptionIds: [answer.optionId], correctOptionIds, isCorrect: answer.optionId === correctOptionIds[0] };
}
const essaysFor = (user) =>
  db.attempts.flatMap((attempt) => attempt.answers.filter(({ type }) => type === 'essay').map((answer) => ({ attempt, answer, lesson: find(db.lessons, attempt.lessonId) })))
    .filter(({ attempt, lesson }) => user.role === 'admin' || (lesson.isActive && visibleClasses(user).some(({ id }) => id === enrollmentOf(attempt.studentId, lesson.courseId)?.classId)));
const pendingEssays = (user) => essaysFor(user).filter(({ answer }) => answer.isCorrect === null);
const toEssay = ({ attempt, answer, lesson }) => {
  const classId = enrollmentOf(attempt.studentId, lesson.courseId)?.classId;
  return {
    attemptId: attempt.id, ...pick(answer, ['position', 'prompt', 'explanation', 'hasImage', 'points', 'text', 'earnedPoints', 'feedback', 'gradedAt', 'gradedBy']), submittedAt: attempt.submittedAt,
    student: pick(toPerson(attempt.studentId), ['id', 'fullName']), class: classId ? pick(classById(classId), ['id', 'name']) : null, course: pick(courseRef(lesson.courseId), ['id', 'name']), lesson: pick(lesson, ['id', 'title']),
  };
};

function submit(user, lesson, answers, submittedAt = now()) {
  const questions = activeQuestions(lesson.id);
  const byQuestion = new Map(answers?.map((answer) => [answer.questionId, answer]));
  const isComplete = questions.length > 0 && answers.length === questions.length && questions.every(({ id }) => byQuestion.has(id));
  if (!isComplete) throw new HttpError(422, 'QUIZ_INCOMPLETE', 'Em cần trả lời đủ các câu hỏi.');
  const graded = questions.map(({ id, type, prompt, explanation = '', options, points }, index) => {
    const result = gradeAnswer(type, options, byQuestion.get(id));
    return { position: index + 1, type, prompt, explanation, hasImage: false, points, earnedPoints: result.isCorrect === null ? null : result.isCorrect ? points : 0, feedback: '', gradedAt: null, gradedBy: null, options: [], selectedOptionIds: [], correctOptionIds: [], text: null, acceptedAnswers: [], pairs: [], ...result };
  });
  const correct = graded.filter(({ isCorrect }) => isCorrect);
  const sum = (items) => items.reduce((total, { points }) => total + points, 0);
  const attempt = { id: randomUUID(), studentId: user.id, lessonId: lesson.id, score: sum(correct), maxScore: sum(graded), correctCount: correct.length, totalCount: graded.length, pendingCount: graded.filter(({ isCorrect }) => isCorrect === null).length, submittedAt, answers: graded };
  db.attempts.push(attempt);
  const key = `${user.id}:${lesson.id}`;
  if (!db.completed.has(key)) db.completed.set(key, submittedAt);
  return attempt;
}

function paginate(rows, query, { defaultSort = '-createdAt', fieldOf = (row, key) => row[key] } = {}) {
  const page = Number(query.get('page') ?? 1);
  const pageSize = Number(query.get('pageSize') ?? 20);
  if (pageSize > 100) throw invalid('pageSize', 'Tối đa 100 dòng mỗi trang.');
  const sort = query.get('sort') ?? defaultSort;
  const key = sort.replace('-', '');
  const direction = sort.startsWith('-') ? -1 : 1;
  const sorted = key === 'program' ? rows : [...rows].sort((a, b) => String(fieldOf(a, key)).localeCompare(String(fieldOf(b, key)), 'vi') * direction);
  return { data: sorted.slice((page - 1) * pageSize, page * pageSize), meta: { page, pageSize, total: rows.length } };
}
const matches = (query, ...values) => {
  const q = (query.get('q') ?? '').toLowerCase();
  return values.some((value) => value?.toLowerCase().includes(q)) || !q;
};
const same = (query, key, value) => !query.get(key) || query.get(key) === value;

function courseFor(user, id) {
  const course = db.courses.find((item) => item.id === id);
  if (!course) throw notFound();
  const allowed = user.role === 'admin' || (user.role === 'teacher' && isAssigned(user, id)) || (user.role === 'student' && course.status === 'active' && grantedStudents(id).includes(user.id));
  if (!allowed) throw forbidden();
  return course;
}
function lessonFor(user, id) {
  const lesson = db.lessons.find((item) => item.id === id);
  if (!lesson) throw notFound();
  courseFor(user, lesson.courseId);
  if (!lesson.isActive && user.role !== 'admin') throw forbidden();
  if (user.role === 'student' && !openingFor(user.id, lesson)) throw new HttpError(403, 'LESSON_NOT_OPEN', 'Bài học chưa được mở.');
  return lesson;
}
function classFor(user, id) {
  const item = find(db.classes, id);
  if (!teaches(user, item)) throw forbidden();
  return item;
}
function classIdsFor(user, courseId, classId) {
  courseFor(user, courseId);
  if (!classId) return user.role === 'admin' ? null : visibleClasses(user, courseId).map(({ id }) => id);
  if (classFor(user, classId).courseId !== courseId) throw notFound();
  return [classId];
}
const need = (user, ...roles) => {
  if (!roles.includes(user.role)) throw forbidden();
};
const find = (rows, id) => rows.find((row) => row.id === id) ?? (() => { throw notFound(); })();
const needManager = (user, lesson) => {
  if (!canManage(user, lesson.courseId) || (!lesson.isActive && user.role !== 'admin')) throw forbidden();
  return lesson;
};
function studentFor(user, courseId, studentId) {
  if (user.role === 'student') {
    if (studentId && studentId !== user.id) throw forbidden();
    return user.id;
  }
  if (!studentId) throw invalid('studentId', 'Cần chọn học sinh.');
  const enrollment = enrollmentOf(studentId, courseId);
  if (!enrollment) throw notFound();
  if (user.role === 'teacher' && !(enrollment.status === 'granted' && enrollment.classId && teaches(user, classById(enrollment.classId)))) throw forbidden();
  return studentId;
}
function reorder(rows, ids, field) {
  if (ids?.length !== rows.length || !rows.every(({ id }) => ids.includes(id))) throw invalid(field, 'Danh sách phải gồm đủ mọi mục, không trùng.');
  ids.forEach((id, index) => { find(rows, id).position = index + 1; });
}
function checkQuestion({ type = 'single_choice', options }) {
  if (['single_choice', 'true_false'].includes(type) && options && options.filter(({ isCorrect }) => isCorrect).length !== 1) throw invalid('options', 'Chọn đúng một đáp án đúng.');
}

const routes = [];
const route = (method, path, handler, isPublic = false) => routes.push({ method, isPublic, handler, pattern: new RegExp(`^/api/v1${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`) });
const file = (body, type) => ({ file: body, type });

route('POST', '/auth/login', ({ body, res }) => {
  const id = body.identifier?.toLowerCase();
  const user = db.users.find((item) => item.email === id || item.username === id);
  if (!user || user.password !== body.password) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không đúng.');
  if (user.status === 'locked') throw new HttpError(403, 'ACCOUNT_LOCKED', 'Tài khoản đang bị khóa. Liên hệ trung tâm để được hỗ trợ.');
  const sid = randomUUID();
  db.sessions.set(sid, user.id);
  res.setHeader('Set-Cookie', `__Host-sid=${sid}; Path=/; HttpOnly; Secure; SameSite=Lax`);
  return { data: toSelf(user) };
}, true);
route('POST', '/auth/logout', ({ sid, res }) => {
  db.sessions.delete(sid);
  res.setHeader('Set-Cookie', '__Host-sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
});
route('GET', '/auth/session', ({ user }) => ({ data: user ? toSelf(user) : null }), true);
route('GET', '/me', ({ user }) => ({ data: toSelf(user) }));

const killSessions = (userId) => db.sessions.forEach((value, key) => value === userId && db.sessions.delete(key));
function checkUserUnique({ email, username }, id) {
  if (email && db.users.some((user) => user.email === email.toLowerCase() && user.id !== id)) throw conflict('Email đã được dùng.');
  if (username && db.users.some((user) => user.username === username.toLowerCase() && user.id !== id)) throw conflict('Tên tài khoản đã được dùng.');
}
function killOtherSessions(user, sid) {
  const others = [...db.sessions].filter(([key, value]) => value === user.id && key !== sid);
  others.forEach(([key]) => db.sessions.delete(key));
  return others.length;
}
route('PATCH', '/me', ({ user, body }) => {
  const changes = Object.fromEntries(Object.entries(body).filter(([key]) => ['fullName', 'email', 'phone'].includes(key)));
  checkUserUnique(changes, user.id);
  return { data: toSelf(Object.assign(user, changes, { updatedAt: now() })) };
});
route('PUT', '/me/avatar', ({ user, upload }) => {
  db.files.set(user.id, upload.body);
  return { data: toUser(Object.assign(user, { hasAvatar: true, updatedAt: now() })) };
});
function removeImage(target, flag) {
  db.files.delete(target.id);
  Object.assign(target, { [flag]: false, updatedAt: now() });
}
route('DELETE', '/me/avatar', ({ user }) => removeImage(user, 'hasAvatar'));
route('POST', '/me/change-password', ({ user, sid, body }) => {
  if (body.currentPassword !== user.password) throw invalid('currentPassword', 'Mật khẩu hiện tại không đúng.');
  if ((body.newPassword ?? '').length < 8) throw invalid('newPassword', 'Mật khẩu cần ít nhất 8 ký tự.');
  user.password = body.newPassword;
  killOtherSessions(user, sid);
});
route('POST', '/me/logout-others', ({ user, sid }) => ({ data: { count: killOtherSessions(user, sid) } }));
route('PATCH', '/me/settings', ({ user, body }) => {
  user.settings = { ...user.settings, ...body };
  return { data: toSelf(user).settings };
});

const ownNotifications = (user) => db.notifications.filter(({ userId }) => userId === user.id);
route('GET', '/notifications', ({ user, query }) => paginate(ownNotifications(user).filter(({ readAt }) => query.get('unread') !== 'true' || !readAt).map(toNotification), query));
route('GET', '/notifications/unread-count', ({ user }) => ({ data: { count: ownNotifications(user).filter(({ readAt }) => !readAt).length } }));
route('POST', '/notifications/read-all', ({ user }) => ownNotifications(user).forEach((item) => { item.readAt ??= now(); }));
route('POST', '/notifications/:id/read', ({ user, id }) => {
  const item = find(ownNotifications(user), id);
  item.readAt ??= now();
  return { data: toNotification(item) };
});
route('DELETE', '/notifications/read', ({ user }) => dropWhere('notifications', ({ userId, readAt }) => userId === user.id && readAt));
route('DELETE', '/notifications/:id', ({ user, id }) => {
  const target = find(ownNotifications(user), id);
  dropWhere('notifications', (item) => item === target);
});

route('GET', '/users', ({ user, query }) => {
  need(user, 'admin');
  const rows = db.users.filter((item) => matches(query, item.fullName, item.email, item.username) && same(query, 'role', item.role) && same(query, 'status', item.status));
  return paginate(rows.map(toUser), query, { fieldOf: (row, key) => (key === 'name' ? row.fullName : row[key]) });
});
route('POST', '/users', ({ user, body }) => {
  need(user, 'admin');
  if (!body.password || body.password.length < 8) throw invalid('password', 'Mật khẩu cần ít nhất 8 ký tự.');
  checkUserUnique(body);
  const created = addUser(body.role, body.fullName, body.username?.toLowerCase() ?? null, body.email?.toLowerCase() ?? null, 0);
  Object.assign(created, { password: body.password, phone: body.phone ?? null });
  return { status: 201, data: toUser(created) };
});
route('GET', '/users/:id', ({ user, id }) => (need(user, 'admin'), { data: toUser(find(db.users, id)) }));
route('PATCH', '/users/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const target = find(db.users, id);
  checkUserUnique(body, id);
  const admins = db.users.filter((item) => item.role === 'admin' && item.status === 'active');
  const demotes = body.status === 'locked' || (body.role && body.role !== 'admin');
  if (demotes && admins.length === 1 && admins[0] === target) throw new HttpError(409, 'LAST_ADMIN', 'Không thể khóa hoặc đổi vai trò của quản trị viên cuối cùng.');
  if (body.status === 'locked' || (body.role && body.role !== target.role)) killSessions(id);
  Object.assign(target, body, { updatedAt: now() });
  return { data: toUser(target) };
});
route('DELETE', '/users/:id', ({ user, id }) => {
  need(user, 'admin');
  const target = find(db.users, id);
  if (target === user) throw new HttpError(409, 'SELF_DELETE', 'Bạn không thể xóa tài khoản đang đăng nhập.');
  const isUsed = db.enrollments.some(({ studentId }) => studentId === id) || db.teachers.some(({ teacherId }) => teacherId === id) || db.classes.some(({ openings }) => [...openings.values()].some(({ openedBy }) => openedBy.id === id));
  if (isUsed) throw inUse('Tài khoản đã có dữ liệu học tập, phân công hoặc cấp quyền nên không xóa được. Hãy khóa tài khoản.');
  killSessions(id);
  dropWhere('notifications', ({ userId }) => userId === id);
  dropWhere('users', (item) => item === target);
});
route('DELETE', '/users/:id/avatar', ({ user, id }) => (need(user, 'admin'), removeImage(find(db.users, id), 'hasAvatar')));
route('POST', '/users/:id/reset-password', ({ user, id, body }) => {
  need(user, 'admin');
  find(db.users, id).password = body.password;
  killSessions(id);
});
route('PUT', '/users/:id/avatar', ({ user, id, upload }) => {
  need(user, 'admin');
  const target = find(db.users, id);
  db.files.set(id, upload.body);
  Object.assign(target, { hasAvatar: true, updatedAt: now() });
  return { data: toUser(target) };
});
route('GET', '/users/:id/avatar', ({ id }) => file(db.files.get(id), 'image/png'));

route('GET', '/programs', ({ user }) => (need(user, 'admin'), { data: listPrograms() }));
const toProgram = (program) => ({ ...program, courseCount: db.courses.filter(({ programId }) => programId === program.id).length });
const listPrograms = () => [...db.programs].sort((a, b) => a.position - b.position).map(toProgram);
function checkProgramName(name, id) {
  if (!name?.trim()) throw invalid('name', 'Nhập tên chương trình.');
  if (db.programs.some((item) => item.name.toLowerCase() === name.trim().toLowerCase() && item.id !== id)) throw conflict('Tên chương trình đã được dùng.');
}
route('POST', '/programs', ({ user, body }) => {
  need(user, 'admin');
  checkProgramName(body.name);
  return { status: 201, data: toProgram(addProgram(body.name.trim(), body.description ?? '')) };
});
route('PUT', '/programs/order', ({ user, body }) => {
  need(user, 'admin');
  reorder(db.programs, body.programIds, 'programIds');
  return { data: listPrograms() };
});
route('PATCH', '/programs/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const program = find(db.programs, id);
  if (body.name !== undefined) checkProgramName(body.name, id);
  return { data: toProgram(Object.assign(program, body.name !== undefined && { name: body.name.trim() }, body.description !== undefined && { description: body.description })) };
});
route('DELETE', '/programs/:id', ({ user, id }) => {
  need(user, 'admin');
  if (toProgram(find(db.programs, id)).courseCount) throw inUse('Chương trình còn khóa học nên không xóa được. Hãy chuyển các khóa sang chương trình khác trước.');
  dropWhere('programs', (item) => item.id === id);
});
route('PUT', '/programs/:id/courses/order', ({ user, id, body }) => {
  need(user, 'admin');
  find(db.programs, id);
  reorder(db.courses.filter(({ programId }) => programId === id), body.courseIds, 'courseIds');
});

const fitsGrade = ({ gradeFrom, gradeTo }, grade) => !grade || (gradeFrom && gradeFrom <= grade && (!gradeTo || gradeTo >= grade));
route('GET', '/courses', ({ user, query }) => {
  const visible = orderedCourses().filter((course) => {
    try { return Boolean(courseFor(user, course.id)); } catch { return false; }
  });
  const rows = visible.filter((course) => matches(query, course.name, course.code) && same(query, 'status', course.status) && same(query, 'programId', course.programId) && fitsGrade(course, Number(query.get('grade'))));
  return paginate(rows.map((course) => toCourse(course, user)), query, { defaultSort: 'program' });
});
function checkCourse({ code, programId, gradeFrom, gradeTo, previousId }, id) {
  if (code && db.courses.some((item) => item.code.toLowerCase() === code.toLowerCase() && item.id !== id)) throw conflict('Mã khóa học đã tồn tại.');
  if (gradeFrom && gradeTo && gradeTo < gradeFrom) throw invalid('gradeTo', 'Lớp kết thúc phải bằng hoặc lớn hơn lớp bắt đầu.');
  if (programId && !db.programs.some((item) => item.id === programId)) throw invalid('programId', 'Chương trình không tồn tại.');
  if (previousId && !courseRef(previousId)) throw invalid('previousId', 'Khóa học trước không tồn tại.');
  for (let next = previousId; next; next = db.courses.find((item) => item.id === next)?.previousId) {
    if (next === id) throw invalid('previousId', 'Khóa học trước đang nối vòng về chính khóa này.');
  }
}
route('POST', '/courses', ({ user, body }) => {
  need(user, 'admin');
  checkCourse(body);
  return { status: 201, data: toCourse(addCourse(body.code, body.name, { description: '', status: 'draft', isPublic: false, ...body, createdAt: now(), updatedAt: now() }), user) };
});
route('GET', '/courses/:id', ({ user, id }) => ({ data: toCourse(courseFor(user, id), user) }));
route('PATCH', '/courses/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const course = find(db.courses, id);
  checkCourse({ ...course, ...body }, id);
  const isMoved = body.programId !== undefined && body.programId !== course.programId;
  return { data: toCourse(Object.assign(course, isMoved && { position: nextPosition(body.programId) }, body, { updatedAt: now() }), user) };
});
route('PUT', '/courses/:id/thumbnail', ({ user, id, upload }) => {
  need(user, 'admin');
  db.files.set(id, upload.body);
  return { data: toCourse(Object.assign(find(db.courses, id), { hasThumbnail: true, updatedAt: now() }), user) };
});
route('DELETE', '/courses/:id/thumbnail', ({ user, id }) => (need(user, 'admin'), removeImage(find(db.courses, id), 'hasThumbnail')));
function dropLessons(ids) {
  dropWhere('assets', ({ lessonId }) => ids.includes(lessonId));
  dropWhere('questions', ({ lessonId }) => ids.includes(lessonId));
  dropWhere('notifications', ({ lesson }) => ids.includes(lesson?.id));
  dropWhere('lessons', ({ id }) => ids.includes(id));
  db.classes.forEach(({ openings }) => ids.forEach((id) => openings.delete(id)));
}
route('DELETE', '/courses/:id', ({ user, id }) => {
  need(user, 'admin');
  find(db.courses, id);
  if (db.enrollments.some(({ courseId }) => courseId === id)) throw inUse('Khóa học đã có đăng ký hoặc dữ liệu học tập nên không xóa được. Hãy chuyển sang ngừng hoạt động.');
  dropLessons(db.lessons.filter(({ courseId }) => courseId === id).map((lesson) => lesson.id));
  dropWhere('teachers', ({ courseId }) => courseId === id);
  dropWhere('classes', ({ courseId }) => courseId === id);
  db.courses.filter(({ previousId }) => previousId === id).forEach((course) => { course.previousId = null; });
  dropWhere('notifications', ({ course }) => course.id === id);
  dropWhere('courses', (course) => course.id === id);
});
route('GET', '/courses/:id/thumbnail', ({ user, id }) => (courseFor(user, id), file(db.files.get(id), 'image/png')));
const publicCourses = () => orderedCourses().filter(({ status, isPublic }) => status === 'active' && isPublic);
route('GET', '/public/courses', ({ query }) => paginate(publicCourses().filter(({ name, code }) => matches(query, name, code)).map(toPublicCourse), query, { defaultSort: 'program' }), true);
route('GET', '/public/courses/:id', ({ id }) => ({ data: toPublicCourse(find(publicCourses(), id)) }), true);
route('GET', '/public/courses/:id/thumbnail', ({ id }) => file(db.files.get(find(publicCourses(), id).id), 'image/png'), true);

const personIsTeacher = (id) => db.users.some((item) => item.id === id && item.role === 'teacher' && item.status === 'active');
function assignTeacher(admin, courseId, teacherId) {
  if (db.teachers.some((item) => item.courseId === courseId && item.teacherId === teacherId)) return;
  db.teachers.push({ courseId, teacherId, grantedAt: now(), canManageQuestions: true });
  notify('course_granted', [teacherId], courseRef(courseId));
  audit('teacher_assigned', admin, { courseId, targetId: teacherId });
}
const CLASS_KEYS = ['name', 'status', 'startDate', 'endDate', 'note'];
function checkClass({ name, startDate, endDate }, courseId, id) {
  if (!name?.trim()) throw invalid('name', 'Nhập tên lớp.');
  if (startDate && endDate && endDate < startDate) throw invalid('endDate', 'Ngày kết thúc phải sau hoặc trùng ngày khai giảng.');
  if (db.classes.some((item) => item.courseId === courseId && item.name.toLowerCase() === name.trim().toLowerCase() && item.id !== id)) throw conflict('Tên lớp đã có trong khóa học này.');
}
function setTeachers(admin, item, teacherIds) {
  const wanted = [...new Set(teacherIds)];
  const added = wanted.filter((id) => !item.teacherIds.includes(id));
  if (!added.every(personIsTeacher)) throw invalid('teacherIds', 'Người được phân công phải là giáo viên đang hoạt động.');
  const refs = { courseId: item.courseId, classId: item.id };
  item.teacherIds.filter((id) => !wanted.includes(id)).forEach((targetId) => audit('class_teacher_removed', admin, { ...refs, targetId }));
  for (const targetId of added) {
    assignTeacher(admin, item.courseId, targetId);
    audit('class_teacher_assigned', admin, { ...refs, targetId });
  }
  item.teacherIds = wanted;
}
const givenKeys = (body, keys) => Object.fromEntries(keys.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));
route('GET', '/courses/:id/classes', ({ user, id }) => {
  need(user, 'admin', 'teacher');
  courseFor(user, id);
  return { data: visibleClasses(user, id).map(toClass) };
});
route('POST', '/courses/:id/classes', ({ user, id, body }) => {
  need(user, 'admin');
  const course = find(db.courses, id);
  checkClass(body, id);
  if (!(body.teacherIds ?? []).every(personIsTeacher)) throw invalid('teacherIds', 'Người được phân công phải là giáo viên đang hoạt động.');
  const item = addClass(course, body.name.trim(), givenKeys(body, CLASS_KEYS.slice(1)));
  setTeachers(user, item, body.teacherIds ?? []);
  return { status: 201, data: toClass(item) };
});
route('GET', '/classes', ({ user, query }) => {
  need(user, 'admin');
  const needs = { teacher: ({ teacherIds }) => !teacherIds.length, schedule: ({ slots }) => !slots.length }[query.get('needs')];
  const order = ['active', 'upcoming', 'finished'];
  const rows = db.classes
    .filter((item) => matches(query, item.name, courseRef(item.courseId).name, ...item.teacherIds.map((id) => toPerson(id).fullName)) && same(query, 'status', item.status) && same(query, 'courseId', item.courseId) && (!needs || (item.status !== 'finished' && needs(item))))
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  const { data, meta } = paginate(rows, query, { defaultSort: 'program' });
  return { data: data.map(toClass), meta };
});
route('GET', '/classes/:id', ({ user, id }) => (need(user, 'admin', 'teacher'), { data: toClass(classFor(user, id)) }));
route('PATCH', '/classes/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const item = find(db.classes, id);
  checkClass({ ...item, ...body }, item.courseId, id);
  if (body.teacherIds) setTeachers(user, item, body.teacherIds);
  return { data: toClass(Object.assign(item, givenKeys(body, CLASS_KEYS))) };
});
route('DELETE', '/classes/:id', ({ user, id }) => {
  need(user, 'admin');
  const { openings } = find(db.classes, id);
  if (openings.size || db.enrollments.some(({ classId }) => classId === id)) throw inUse('Lớp đã có học sinh hoặc đã mở bài nên không xóa được. Hãy chuyển lớp sang đã kết thúc.');
  dropWhere('classes', (item) => item.id === id);
});
// Lịch giả lập đơn giản: đổi giờ hằng tuần áp dụng cho cả buổi đã qua.
const shiftDay = (day, count) => new Date(Date.parse(day) + count * 864e5).toISOString().slice(0, 10);
const weekdayOf = (day) => new Date(day).getUTCDay() || 7;
function sessionsOf(item, from, to) {
  const rows = item.changes.map((change) => ({ changeId: change.id, ...change, status: !change.originalDate ? 'extra' : change.isCancelled ? 'cancelled' : 'moved' })).filter(({ date }) => date >= from && date <= to);
  for (let day = from; item.startDate && day <= to; day = shiftDay(day, 1)) {
    if (day < item.startDate || (item.endDate && day > item.endDate)) continue;
    for (const { weekday, startTime, endTime } of item.slots) {
      if (weekday !== weekdayOf(day) || item.changes.some((change) => change.originalDate === day && change.originalStartTime === startTime)) continue;
      rows.push({ id: `${item.id}:${day}:${startTime}`, changeId: null, date: day, startTime, endTime, status: 'scheduled', originalDate: day, originalStartTime: startTime, note: '' });
    }
  }
  const refs = { class: pick(item, ['id', 'name']), course: pick(find(db.courses, item.courseId), ['id', 'name']), teachers: item.teacherIds.map((id) => find(db.users, id).fullName) };
  return rows.map((row) => ({ ...row, ...refs }));
}
function openClass(user, id) {
  need(user, 'admin');
  const item = find(db.classes, id);
  if (item.status === 'finished') throw new HttpError(409, 'CLASS_FINISHED', 'Lớp đã kết thúc nên không đổi được lịch.');
  return item;
}
function assertFree(item, { date, startTime, endTime }, ignored) {
  const busy = sessionsOf(item, date, date).some((row) => row.status !== 'cancelled' && row !== ignored && row.changeId !== ignored?.id && startTime < row.endTime && row.startTime < endTime);
  if (busy) throw invalid('startTime', 'Lớp đã có buổi khác trùng giờ trong ngày này.');
}
const SESSION_KEYS = ['date', 'startTime', 'endTime', 'note'];
route('GET', '/calendar', ({ user, query }) => {
  const classId = query.get('classId');
  const own = user.role === 'student' ? db.classes.filter((item) => find(db.courses, item.courseId).status === 'active' && grantedStudents(item.courseId, [item.id]).includes(user.id)) : visibleClasses(user);
  const rows = own.filter(({ id }) => !classId || id === classId).flatMap((item) => sessionsOf(item, query.get('from'), query.get('to')));
  return { data: rows.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)) };
});
route('GET', '/classes/:id/schedule', ({ user, id }) => (need(user, 'admin'), { data: { slots: find(db.classes, id).slots } }));
route('PUT', '/classes/:id/schedule', ({ user, id, body }) => {
  const item = openClass(user, id);
  if (body.slots.length && !item.startDate) throw invalid('slots', 'Lớp chưa có ngày khai giảng. Hãy sửa lớp và nhập ngày khai giảng trước.');
  item.slots = body.slots.toSorted((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));
  item.changes = item.changes.filter(({ originalDate, originalStartTime }) => !originalDate || item.slots.some((slot) => slot.weekday === weekdayOf(originalDate) && slot.startTime === originalStartTime));
  return { data: { slots: item.slots } };
});
route('POST', '/classes/:id/session-changes', ({ user, id, body }) => {
  const item = openClass(user, id);
  const { originalDate = null, originalStartTime = null, isCancelled = false } = body;
  const existing = item.changes.find((change) => originalDate && change.originalDate === originalDate && change.originalStartTime === originalStartTime);
  const times = isCancelled ? { date: originalDate, ...pick(item.slots.find((slot) => slot.weekday === weekdayOf(originalDate) && slot.startTime === originalStartTime), ['startTime', 'endTime']), note: body.note ?? '' } : { note: '', ...givenKeys(body, SESSION_KEYS) };
  const change = { id: existing?.id ?? randomUUID(), originalDate, originalStartTime, isCancelled, ...times };
  const others = item.changes.filter((row) => row !== existing);
  if (!isCancelled) assertFree({ ...item, changes: [...others, change] }, change, change);
  item.changes = [...others, change];
  return { status: 201, data: { id: change.id } };
});
route('PUT', '/classes/:id/session-changes/:changeId', ({ user, id, changeId, body }) => {
  const item = openClass(user, id);
  const change = find(item.changes, changeId);
  assertFree(item, body, change);
  Object.assign(change, givenKeys(body, SESSION_KEYS));
});
route('DELETE', '/classes/:id/session-changes/:changeId', ({ user, id, changeId }) => {
  const item = openClass(user, id);
  find(item.changes, changeId);
  item.changes = item.changes.filter((change) => change.id !== changeId);
});
function classAndLesson(user, classId, lessonId) {
  const item = classFor(user, classId);
  const lesson = lessonFor(user, lessonId);
  if (lesson.courseId !== item.courseId) throw notFound();
  return { item, lesson };
}
function checkOpening(item, lesson) {
  if (item.status !== 'active') throw new HttpError(409, 'CLASS_NOT_ACTIVE', 'Chỉ mở bài được cho lớp đang học.');
  if (!lesson.isActive) throw new HttpError(409, 'LESSON_HIDDEN', 'Bài đang ẩn nên chưa mở được. Hãy hiện bài trước.');
}
function openFor(user, item, lesson) {
  if (item.openings.has(lesson.id)) return 0;
  item.openings.set(lesson.id, { openedAt: now(), openedBy: pick(user, ['id', 'fullName']) });
  notify('lesson_opened', grantedStudents(item.courseId, [item.id]), courseRef(item.courseId), { lesson });
  audit('lesson_opened', user, { courseId: item.courseId, lessonId: lesson.id, classId: item.id });
  return 1;
}
route('POST', '/courses/:id/lessons/open', ({ user, id, body }) => {
  need(user, 'admin');
  const pairs = body.classIds.flatMap((classId) => body.lessonIds.map((lessonId) => classAndLesson(user, classId, lessonId)));
  if (!pairs.length || pairs.some(({ item }) => item.courseId !== id)) throw invalid('lessonIds', 'Có bài học không thuộc khóa này.');
  pairs.forEach(({ item, lesson }) => checkOpening(item, lesson));
  return { data: { openedCount: pairs.reduce((sum, { item, lesson }) => sum + openFor(user, item, lesson), 0) } };
});
route('POST', '/classes/:id/lessons/:lessonId/open', ({ user, id, lessonId }) => {
  need(user, 'admin', 'teacher');
  const { item, lesson } = classAndLesson(user, id, lessonId);
  checkOpening(item, lesson);
  openFor(user, item, lesson);
  return { data: toLessonItem(lesson, user, id) };
});
route('POST', '/classes/:id/lessons/:lessonId/close', ({ user, id, lessonId }) => {
  need(user, 'admin');
  const { item, lesson } = classAndLesson(user, id, lessonId);
  if (item.openings.delete(lessonId)) audit('lesson_closed', user, { courseId: item.courseId, lessonId, classId: id });
  return { data: toLessonItem(lesson, user, id) };
});

route('GET', '/courses/:id/lessons', ({ user, id, query }) => {
  courseFor(user, id);
  const classId = user.role === 'student' ? null : query.get('classId');
  if (classId) classIdsFor(user, id, classId);
  const rows = user.role === 'admin' ? db.lessons.filter(({ courseId }) => courseId === id).sort((a, b) => a.position - b.position) : activeLessons(id);
  return { data: rows.map((lesson) => toLessonItem(lesson, user, classId)) };
});
route('POST', '/courses/:id/lessons', ({ user, id, body }) => (need(user, 'admin'), { status: 201, data: toLesson(addLesson(find(db.courses, id), body.title, body), user) }));
route('PUT', '/courses/:id/lessons/order', ({ user, id, body }) => {
  need(user, 'admin');
  const rows = db.lessons.filter(({ courseId }) => courseId === id);
  reorder(rows, body.lessonIds, 'lessonIds');
  return { data: rows.sort((a, b) => a.position - b.position).map((lesson) => toLessonItem(lesson, user)) };
});
route('GET', '/lessons/:id', ({ user, id }) => {
  const lesson = lessonFor(user, id);
  const key = `${user.id}:${id}`;
  if (user.role === 'student' && !db.views.has(key)) db.views.set(key, now());
  return { data: toLesson(lesson, user) };
});
route('PATCH', '/lessons/:id', ({ user, id, body }) => (need(user, 'admin'), { data: toLesson(Object.assign(find(db.lessons, id), body), user) }));
route('DELETE', '/lessons/:id', ({ user, id }) => {
  need(user, 'admin');
  const { courseId } = find(db.lessons, id);
  if ([...db.views.keys()].some((key) => key.endsWith(`:${id}`)) || db.attempts.some(({ lessonId }) => lessonId === id)) throw inUse('Bài đã có học sinh học nên không xóa được. Hãy ngừng dùng bài.');
  dropLessons([id]);
  db.lessons.filter((lesson) => lesson.courseId === courseId).sort((a, b) => a.position - b.position).forEach((lesson, index) => { lesson.position = index + 1; });
});
const newestFirst = (rows) => rows.toReversed().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
route('GET', '/lessons/:id/history', ({ user, id }) => {
  need(user, 'admin', 'teacher');
  const classIds = classIdsFor(user, lessonFor(user, id).courseId);
  return { data: newestFirst(db.audits.filter((item) => item.lesson?.id === id && ['lesson_opened', 'lesson_closed'].includes(item.action) && (!classIds || classIds.includes(item.class?.id)))).slice(0, 100) };
});
route('GET', '/audit-logs', ({ user, query }) => {
  need(user, 'admin');
  return paginate(newestFirst(db.audits.filter((item) => matches(query, item.actor?.fullName, item.target?.fullName) && same(query, 'action', item.action) && same(query, 'courseId', item.course?.id))), query);
});
route('POST', '/lessons/:id/assets', ({ user, id, body, upload }) => {
  need(user, 'admin');
  find(db.lessons, id);
  const asset = { id: randomUUID(), lessonId: id, mime: null, size: null, externalUrl: null };
  if (upload) {
    const kind = upload.type.split('/')[0];
    Object.assign(asset, { type: ['image', 'video'].includes(kind) ? kind : 'document', name: upload.fields.name ?? upload.filename, mime: upload.type, size: upload.body.length });
    db.files.set(asset.id, upload.body);
  } else Object.assign(asset, body);
  db.assets.push(asset);
  return { status: 201, data: toAsset(asset) };
});
route('PUT', '/lessons/:id/assets/order', ({ user, id, body }) => {
  need(user, 'admin');
  find(db.lessons, id);
  const rows = db.assets.filter(({ lessonId }) => lessonId === id);
  if (body.assetIds.length !== rows.length || !rows.every((asset) => body.assetIds.includes(asset.id))) throw invalid('assetIds', 'Danh sách phải gồm đủ mọi tệp của bài, không trùng.');
  dropWhere('assets', ({ lessonId }) => lessonId === id);
  db.assets.push(...body.assetIds.map((assetId) => find(rows, assetId)));
});
route('PATCH', '/assets/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const asset = find(db.assets, id);
  if (body.externalUrl && asset.type !== 'video_link') throw invalid('externalUrl', 'Chỉ link video mới đổi được địa chỉ.');
  return { data: toAsset(Object.assign(asset, body)) };
});
route('DELETE', '/assets/:id', ({ user, id }) => {
  need(user, 'admin');
  db.assets.splice(db.assets.indexOf(find(db.assets, id)), 1);
});
route('GET', '/assets/:id/content', ({ user, id }) => {
  const asset = find(db.assets, id);
  lessonFor(user, asset.lessonId);
  if (!db.files.has(id)) throw notFound();
  return file(db.files.get(id), asset.mime);
});

const toAssignment = ({ teacherId, grantedAt, canManageQuestions }) => ({ teacher: toPerson(teacherId), grantedAt, canManageQuestions });
const assignmentOf = (courseId, teacherId) => db.teachers.find((item) => item.courseId === courseId && item.teacherId === teacherId) ?? (() => { throw notFound(); })();
route('GET', '/courses/:id/teachers', ({ user, id }) => (need(user, 'admin'), { data: db.teachers.filter(({ courseId }) => courseId === id).map(toAssignment) }));
route('POST', '/courses/:id/teachers', ({ user, id, body }) => {
  need(user, 'admin');
  find(db.courses, id);
  if (db.teachers.some((item) => item.courseId === id && item.teacherId === body.teacherId)) throw conflict('Giáo viên đã được phân công.');
  if (!personIsTeacher(body.teacherId)) throw invalid('teacherId', 'Người được phân công phải là giáo viên đang hoạt động.');
  assignTeacher(user, id, body.teacherId);
  return { status: 201, data: toAssignment(assignmentOf(id, body.teacherId)) };
});
route('PATCH', '/courses/:id/teachers/:teacherId', ({ user, id, teacherId, body }) => {
  need(user, 'admin');
  const assignment = assignmentOf(id, teacherId);
  if (assignment.canManageQuestions !== body.canManageQuestions) audit(`question_permission_${body.canManageQuestions ? 'granted' : 'revoked'}`, user, { courseId: id, targetId: teacherId });
  return { data: toAssignment(Object.assign(assignment, { canManageQuestions: body.canManageQuestions })) };
});
route('DELETE', '/courses/:id/teachers/:teacherId', ({ user, id, teacherId }) => {
  need(user, 'admin');
  const assignment = assignmentOf(id, teacherId);
  dropWhere('teachers', (item) => item === assignment);
  db.classes.filter(({ courseId }) => courseId === id).forEach((item) => { item.teacherIds = item.teacherIds.filter((value) => value !== teacherId); });
  audit('teacher_revoked', user, { courseId: id, targetId: teacherId });
});

const invalidTransition = (message = 'Không thể chuyển sang trạng thái này.') => new HttpError(409, 'INVALID_TRANSITION', message);
function addEnrollment(studentId, courseId, status = 'pending') {
  const item = { id: randomUUID(), studentId, courseId, classId: null, transferredToId: null, status, grantedAt: null, revokedAt: null, createdAt: now(), updatedAt: now() };
  db.enrollments.push(item);
  return item;
}
function checkClassChoice(classId, courseId) {
  const item = classById(classId);
  if (item?.courseId !== courseId) throw invalid('classId', 'Lớp không thuộc khóa học này.');
  if (item.status === 'finished') throw invalid('classId', 'Lớp đã kết thúc, hãy chọn lớp khác.');
}
function grant(admin, item, classId) {
  Object.assign(item, { status: 'granted', grantedAt: now(), revokedAt: null, transferredToId: null, updatedAt: now() }, classId !== undefined && { classId });
  notify('course_granted', [item.studentId], courseRef(item.courseId));
  audit('enrollment_granted', admin, { courseId: item.courseId, classId: item.classId, targetId: item.studentId });
  return item;
}
const auditStudent = (action, admin, item) => audit(action, admin, { courseId: item.courseId, classId: item.classId, targetId: item.studentId });

route('GET', '/me/enrollments', ({ user }) => {
  need(user, 'student');
  const own = db.enrollments.filter(({ studentId }) => studentId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { data: own.map((item) => ({ ...pick(toEnrollment(item), ['id', 'status', 'course', 'transferredTo', 'createdAt', 'updatedAt']), class: item.classId ? pick(classById(item.classId), ['name', 'status']) : null })) };
});
route('POST', '/me/enrollments', ({ user, body }) => {
  need(user, 'student');
  find(publicCourses(), body.courseId);
  const current = enrollmentOf(user.id, body.courseId);
  if (current && !['rejected', 'cancelled'].includes(current.status)) throw conflict('Khóa học này đã có đăng ký của học sinh.');
  const item = current ? Object.assign(current, { status: 'pending', transferredToId: null, updatedAt: now() }) : addEnrollment(user.id, body.courseId);
  return { status: 201, data: { ...pick(toEnrollment(item), ['id', 'status', 'course', 'transferredTo', 'createdAt', 'updatedAt']), class: item.classId ? pick(classById(item.classId), ['name', 'status']) : null } };
});
route('GET', '/enrollments', ({ user, query }) => {
  need(user, 'admin');
  const onlyUnassigned = query.get('unassigned') === 'true';
  const rows = db.enrollments.filter((item) => {
    const student = toPerson(item.studentId);
    return matches(query, student.fullName, student.email, student.username) && ['courseId', 'studentId', 'classId', 'status'].every((key) => same(query, key, item[key])) && (!onlyUnassigned || (item.status === 'granted' && !item.classId));
  });
  return paginate(rows.map(toEnrollment), query);
});
route('POST', '/enrollments', ({ user, body }) => {
  need(user, 'admin');
  if (find(db.users, body.studentId).role !== 'student') throw invalid('studentId', 'Người đăng ký phải là học sinh.');
  find(db.courses, body.courseId);
  const current = enrollmentOf(body.studentId, body.courseId);
  if (body.classId && !body.grant) throw invalid('classId', 'Chỉ xếp lớp khi cấp quyền học.');
  if (current && (!body.grant || current.status === 'granted')) throw conflict(body.grant ? 'Học sinh đang học khóa này.' : 'Khóa học này đã có đăng ký của học sinh.');
  if (body.classId) checkClassChoice(body.classId, body.courseId);
  const item = current ?? addEnrollment(body.studentId, body.courseId);
  if (body.grant) grant(user, item, body.classId);
  return { status: 201, data: toEnrollment(item) };
});
const TRANSITIONS = { pending: ['confirmed', 'granted', 'rejected', 'cancelled'], confirmed: ['granted', 'cancelled'], granted: ['revoked'], revoked: ['granted'], rejected: ['pending'], cancelled: ['pending'] };
route('PATCH', '/enrollments/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const item = find(db.enrollments, id);
  const { status, classId } = body;
  if (!status && classId === undefined) throw invalid('status', 'Cần trạng thái hoặc lớp.');
  if (status && !TRANSITIONS[item.status].includes(status)) throw invalidTransition();
  if (!status && item.status !== 'granted') throw invalidTransition('Chỉ xếp lớp cho học sinh đang có quyền học.');
  if (status && status !== 'granted' && classId) throw invalid('classId', 'Chỉ xếp lớp khi cấp quyền học.');
  if (classId && classId !== item.classId) checkClassChoice(classId, item.courseId);
  if (status === 'granted') grant(user, item, classId);
  else if (status) {
    Object.assign(item, { status, transferredToId: null, updatedAt: now() }, status === 'revoked' && { revokedAt: now() });
    if (status === 'revoked') auditStudent('enrollment_revoked', user, item);
  } else if (classId !== item.classId) {
    Object.assign(item, { classId, updatedAt: now() });
    auditStudent('student_class_changed', user, item);
  }
  return { data: toEnrollment(item) };
});
const WAITING = ['pending', 'confirmed'];
route('POST', '/enrollments/:id/transfer', ({ user, id, body: { courseId, classId } }) => {
  need(user, 'admin');
  const source = find(db.enrollments, id);
  find(db.courses, courseId);
  if (source.courseId === courseId) throw invalid('courseId', 'Hãy chọn khóa học khác với khóa đang học.');
  const isLearning = source.status === 'granted';
  const current = enrollmentOf(source.studentId, courseId);
  if (!isLearning && !WAITING.includes(source.status)) throw invalidTransition('Chỉ chuyển khóa cho đăng ký đang học hoặc đang chờ duyệt.');
  if (current?.status === 'granted') throw conflict('Học sinh đang học khóa muốn chuyển đến.');
  if (!isLearning && WAITING.includes(current?.status)) throw conflict('Học sinh đã đăng ký khóa muốn chuyển đến.');
  if (!isLearning && classId) throw invalid('classId', 'Chỉ xếp lớp khi học sinh đang có quyền học.');
  if (classId) checkClassChoice(classId, courseId);
  const target = current ?? addEnrollment(source.studentId, courseId, 'cancelled');
  const { status } = source;
  Object.assign(source, isLearning ? { status: 'revoked', revokedAt: now() } : { status: 'cancelled' }, { transferredToId: courseId, updatedAt: now() });
  if (isLearning) {
    auditStudent('enrollment_revoked', user, source);
    grant(user, target, classId);
  } else Object.assign(target, { status, transferredToId: null, updatedAt: now() });
  return { data: toEnrollment(target) };
});
route('DELETE', '/enrollments/:id', ({ user, id }) => {
  need(user, 'admin');
  if (find(db.enrollments, id).grantedAt) throw inUse('Đăng ký đã từng được cấp quyền nên phải giữ lại lịch sử. Hãy thu hồi quyền.');
  dropWhere('enrollments', (item) => item.id === id);
});

function addConsultation(body) {
  const item = { id: randomUUID(), ...pick(body, ['parentName', 'studentName', 'phone']), email: body.email || null, message: body.message ?? '', course: courseRef(body.courseId), status: body.status ?? 'new', note: body.note ?? '', createdAt: now(), updatedAt: now() };
  db.consultations.push(item);
  return item;
}
route('POST', '/public/consultation-requests', ({ body }) => {
  addConsultation({ ...body, status: 'new', note: '' });
  return { status: 201, data: { received: true } };
}, true);
route('GET', '/consultation-requests', ({ user, query }) => {
  need(user, 'admin');
  return paginate(db.consultations.filter((item) => matches(query, item.parentName, item.studentName, item.phone, item.email) && same(query, 'status', item.status)), query);
});
route('PATCH', '/consultation-requests/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const { courseId, ...fields } = body;
  return { data: Object.assign(find(db.consultations, id), fields, courseId !== undefined && { course: courseRef(courseId) }, { updatedAt: now() }) };
});
route('POST', '/consultation-requests', ({ user, body }) => (need(user, 'admin'), { status: 201, data: addConsultation(body) }));
route('DELETE', '/consultation-requests/:id', ({ user, id }) => {
  need(user, 'admin');
  find(db.consultations, id);
  dropWhere('consultations', (item) => item.id === id);
});

route('GET', '/public/site-content', () => ({ data: Object.fromEntries([...db.site.values()].map(({ key, content }) => [key, content])) }), true);
route('GET', '/public/site-images/:id', ({ id }) => {
  const image = db.files.get(id);
  if (!image?.type) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy ảnh.');
  return file(image.body, image.type);
}, true);
route('GET', '/site-content', ({ user }) => (need(user, 'admin'), { data: [...db.site.values()] }));
route('PUT', '/site-content/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const section = { key: id, content: body, updatedAt: now(), updatedBy: pick(user, ['id', 'fullName']) };
  db.site.set(id, section);
  return { data: section };
});
route('PUT', '/site-content/:id/translations/en', ({ user, id, body }) => {
  need(user, 'admin');
  const section = { key: `${id}:en`, content: body, updatedAt: now(), updatedBy: pick(user, ['id', 'fullName']) };
  db.site.set(section.key, section);
  return { data: section };
});
route('DELETE', '/site-content/:id', ({ user, id }) => {
  need(user, 'admin');
  db.site.delete(id);
  db.site.delete(`${id}:en`);
});
route('POST', '/site-images', ({ user, upload }) => {
  need(user, 'admin');
  const id = randomUUID();
  db.files.set(id, { body: upload.body, type: upload.type });
  return { status: 201, data: { id } };
});

const toQuestionOptions = (options) => options.map((option, index) => ({ id: randomUUID(), isCorrect: false, matchContent: null, ...option, position: index + 1 }));
const HIDDEN_OPTIONS = { essay: () => [], short_answer: () => [], fill_blank: (options) => options.map(({ id }) => ({ id, content: '' })), ordering: (options) => [...options.slice(1), options[0]].map((option) => pick(option, ['id', 'content'])) };
route('GET', '/lessons/:id/questions', ({ user, id }) => (needManager(user, find(db.lessons, id)), { data: db.questions.filter(({ lessonId }) => lessonId === id).sort((a, b) => a.position - b.position) }));
route('POST', '/lessons/:id/questions', ({ user, id, body }) => {
  needManager(user, find(db.lessons, id));
  checkQuestion(body);
  const question = addQuestion(find(db.lessons, id), body.type, body.prompt, body.points, [], -1, body.isActive ?? true);
  return { status: 201, data: Object.assign(question, { explanation: body.explanation ?? '', options: toQuestionOptions(body.options) }) };
});
route('PUT', '/lessons/:id/questions/order', ({ user, id, body }) => {
  needManager(user, find(db.lessons, id));
  const rows = db.questions.filter(({ lessonId }) => lessonId === id);
  reorder(rows, body.questionIds, 'questionIds');
  return { data: rows.sort((a, b) => a.position - b.position) };
});
route('PATCH', '/questions/:id', ({ user, id, body }) => {
  needManager(user, find(db.lessons, find(db.questions, id).lessonId));
  checkQuestion(body);
  const options = body.options && toQuestionOptions(body.options);
  return { data: Object.assign(find(db.questions, id), body, options && { options }) };
});
route('DELETE', '/questions/:id', ({ user, id }) => {
  needManager(user, find(db.lessons, find(db.questions, id).lessonId));
  db.questions.splice(db.questions.indexOf(find(db.questions, id)), 1);
});
route('GET', '/lessons/:id/quiz', ({ user, id }) => {
  need(user, 'student');
  const lesson = lessonFor(user, id);
  return { data: { lessonId: id, lessonTitle: lesson.title, questions: activeQuestions(id).map((question) => ({ ...pick(question, ['id', 'type', 'prompt', 'points']), hasImage: false, matches: question.type === 'matching' ? question.options.map(({ id: matchId, matchContent }) => ({ id: matchId, content: matchContent })).reverse() : [], options: HIDDEN_OPTIONS[question.type]?.(question.options) ?? question.options.map((option) => pick(option, ['id', 'content'])) })) } };
});
route('POST', '/lessons/:id/attempts', ({ user, id, body }) => {
  need(user, 'student');
  const lesson = lessonFor(user, id);
  if (!db.views.has(`${user.id}:${id}`)) throw new HttpError(409, 'LESSON_NOT_VIEWED', 'Em cần xem bài học trước khi nộp bài.');
  const wasCompleted = Boolean(completedAt(user.id, lesson));
  const attempt = submit(user, lesson, body.answers);
  if (!wasCompleted) notify('lesson_completed', classById(enrollmentOf(user.id, lesson.courseId).classId).teacherIds, courseRef(lesson.courseId), { lesson, actor: user });
  return { status: 201, data: toAttemptDetail(attempt) };
});
route('GET', '/lessons/:id/attempts', ({ user, id, query }) => {
  const { courseId } = lessonFor(user, id);
  return { data: attemptsOf(studentFor(user, courseId, query.get('studentId')), id).map(toAttempt) };
});
route('GET', '/essays', ({ user, query }) => {
  need(user, 'admin', 'teacher');
  const isGraded = query.get('status') === 'graded';
  const rows = essaysFor(user).filter(({ answer }) => (answer.isCorrect !== null) === isGraded).map(toEssay)
    .filter((essay) => (!query.get('classId') || essay.class?.id === query.get('classId')) && matches(query, essay.student.fullName, essay.lesson.title));
  return paginate(rows, query, { defaultSort: 'program' });
});
route('PUT', '/attempts/:id/answers/:position/grade', ({ user, id, position, body }) => {
  need(user, 'admin', 'teacher');
  const row = essaysFor(user).find(({ attempt, answer }) => attempt.id === id && String(answer.position) === position);
  if (!row) throw forbidden();
  const { attempt, answer } = row;
  if (!(Number.isInteger(body.points) && body.points >= 0 && body.points <= answer.points)) throw invalid('points', `Điểm từ 0 đến ${answer.points}.`);
  const wasPending = answer.isCorrect === null;
  Object.assign(answer, { earnedPoints: body.points, isCorrect: body.points === answer.points, feedback: body.feedback ?? answer.feedback, gradedAt: now(), gradedBy: pick(user, ['id', 'fullName']) });
  Object.assign(attempt, { score: attempt.answers.reduce((total, item) => total + (item.earnedPoints ?? 0), 0), correctCount: attempt.answers.filter(({ isCorrect }) => isCorrect).length, pendingCount: attempt.answers.filter(({ isCorrect }) => isCorrect === null).length });
  if (wasPending && !attempt.pendingCount) notify('essay_graded', [attempt.studentId], courseRef(row.lesson.courseId), { lesson: row.lesson });
  return { data: toEssay(row) };
});
route('GET', '/attempts/:id', ({ user, id }) => {
  const attempt = find(db.attempts, id);
  if (user.role === 'student' && attempt.studentId !== user.id) throw forbidden();
  studentFor(user, lessonFor(user, attempt.lessonId).courseId, attempt.studentId);
  return { data: toAttemptDetail(attempt) };
});

const latestLesson = (studentId, courseId) => {
  const last = activeLessons(courseId).filter(({ id }) => db.views.has(`${studentId}:${id}`) || attemptsOf(studentId, id).length).at(-1);
  return last ? pick(last, ['id', 'title', 'position']) : null;
};
route('GET', '/courses/:id/students', ({ user, id, query }) => {
  need(user, 'admin', 'teacher');
  const classIds = classIdsFor(user, id, query.get('classId'));
  const isAdmin = user.role === 'admin';
  const statuses = isAdmin && query.get('includeRevoked') === 'true' ? ['granted', 'revoked'] : ['granted'];
  const onlyUnassigned = isAdmin && query.get('unassigned') === 'true';
  const rows = db.enrollments.filter((item) => {
    if (item.courseId !== id || !statuses.includes(item.status) || (onlyUnassigned ? item.classId : classIds && !classIds.includes(item.classId))) return false;
    const { completedLessons, totalLessons } = summaryOf(item.studentId, id);
    const state = completedLessons === 0 ? 'not_started' : completedLessons === totalLessons ? 'completed' : 'in_progress';
    const student = toPerson(item.studentId);
    return matches(query, student.fullName, student.email, student.username) && same(query, 'progress', state);
  });
  const { data, meta } = paginate(rows, query, { defaultSort: 'name', fieldOf: (row, key) => (key === 'name' ? toPerson(row.studentId).fullName : row[key]) });
  return { data: data.map((item) => ({ student: toPerson(item.studentId), enrollmentId: item.id, enrollmentStatus: item.status, class: classRef(item.classId), progress: summaryOf(item.studentId, id), averageBestPercent: averageBest(item.studentId, id), latestLesson: latestLesson(item.studentId, id) })), meta };
});
route('GET', '/lessons/:id/students', ({ user, id, query }) => {
  need(user, 'admin', 'teacher');
  const lesson = lessonFor(user, id);
  const classIds = classIdsFor(user, lesson.courseId, query.get('classId'));
  const rows = db.enrollments
    .filter((item) => item.courseId === lesson.courseId && item.status === 'granted' && (!classIds || classIds.includes(item.classId)))
    .map(({ studentId, classId }) => ({
      student: toPerson(studentId), class: classRef(classId), isOpen: Boolean(openingFor(studentId, lesson)), firstViewedAt: db.views.get(`${studentId}:${id}`) ?? null,
      completedAt: completedAt(studentId, lesson), attemptCount: attemptsOf(studentId, id).length, best: toAttempt(bestOf(studentId, id)),
    }))
    .filter((row) => matches(query, row.student.fullName, row.student.username, row.student.email) && same(query, 'state', row.completedAt ? 'completed' : row.firstViewedAt ? 'in_progress' : 'not_started'));
  return paginate(rows, query, { defaultSort: 'name', fieldOf: ({ student }) => student.fullName });
});
route('GET', '/courses/:id/progress', ({ user, id, query }) => {
  courseFor(user, id);
  const studentId = studentFor(user, id, query.get('studentId'));
  const lessons = activeLessons(id).map((lesson) => ({
    lessonId: lesson.id, ...pick(lesson, ['title', 'position']), isOpen: Boolean(openingFor(studentId, lesson)), hasQuiz: activeQuestions(lesson.id).length > 0, status: statusOf(studentId, lesson),
    firstViewedAt: db.views.get(`${studentId}:${lesson.id}`) ?? null, completedAt: completedAt(studentId, lesson), attemptCount: attemptsOf(studentId, lesson.id).length, best: toAttempt(bestOf(studentId, lesson.id)),
  }));
  return { data: { course: courseRef(id), student: pick(find(db.users, studentId), ['id', 'fullName']), class: classRef(enrollmentOf(studentId, id)?.classId), summary: summaryOf(studentId, id), lessons } };
});
route('GET', '/courses/:id/lesson-stats', ({ user, id, query }) => {
  need(user, 'admin', 'teacher');
  const classIds = classIdsFor(user, id, query.get('classId'));
  const students = grantedStudents(id, classIds);
  const classes = db.classes.filter((item) => item.courseId === id && (!classIds || classIds.includes(item.id)));
  return { data: { studentCount: students.length, lessons: activeLessons(id).map((lesson) => {
    const best = students.map((studentId) => bestOf(studentId, lesson.id)).filter(Boolean);
    return { ...pick(lesson, ['id', 'title', 'position']), openClassCount: classes.filter(({ openings }) => openings.has(lesson.id)).length, hasQuiz: activeQuestions(lesson.id).length > 0, completedCount: students.filter((studentId) => completedAt(studentId, lesson)).length, attemptedCount: best.length, averageBestPercent: average(best.map((item) => ratio(item) * 100)) };
  }) } };
});
function adminDashboard() {
  const active = orderedCourses().filter(({ status }) => status === 'active');
  const withStatus = (status) => db.enrollments.filter((item) => item.status === status);
  const count = (role) => db.users.filter((item) => item.role === role).length;
  const students = active.flatMap(({ id }) => grantedStudents(id).map((studentId) => summaryOf(studentId, id))).map(({ completedLessons, totalLessons }) => (totalLessons ? completedLessons / totalLessons : 0));
  return {
    role: 'admin', studentCount: count('student'), teacherCount: count('teacher'), courseCount: db.courses.length, activeCourseCount: active.length,
    activeClassCount: db.classes.filter(({ status }) => status === 'active').length, grantedCount: withStatus('granted').length,
    averageCompletionPercent: toPercent(students.reduce((sum, value) => sum + value, 0), students.length),
    todo: {
      pendingEnrollments: withStatus('pending').length, confirmedEnrollments: withStatus('confirmed').length, unassignedStudents: withStatus('granted').filter(({ classId }) => !classId).length,
      newConsultations: db.consultations.filter(({ status }) => status === 'new').length, classesWithoutTeacher: db.classes.filter(({ status, teacherIds }) => status !== 'finished' && !teacherIds.length).length,
      pendingEssays: pendingEssays({ role: 'admin' }).length,
    },
    courses: active
      .map((course) => ({ ...courseRef(course.id), studentCount: grantedStudents(course.id).length, activeClassCount: db.classes.filter(({ courseId, status }) => courseId === course.id && status === 'active').length, averageCompletionPercent: averagesOf(course.id, grantedStudents(course.id)).averageCompletionPercent }))
      .filter(({ studentCount }) => studentCount > 0).sort((a, b) => b.studentCount - a.studentCount).slice(0, 10),
  };
}
function teacherDashboard(user) {
  const classes = visibleClasses(user);
  return { role: 'teacher', pendingEssays: pendingEssays(user).length, classes: classes.map(toClass), coursesWithoutClass: orderedCourses().filter(({ id }) => isAssigned(user, id) && !classes.some(({ courseId }) => courseId === id)).map(({ id }) => courseRef(id)) };
}
function studentDashboard(user) {
  const courses = orderedCourses().filter(({ id, status }) => status === 'active' && grantedStudents(id).includes(user.id));
  const lessonsById = new Map(db.lessons.filter(({ courseId }) => courses.some(({ id }) => id === courseId)).map((lesson) => [lesson.id, lesson]));
  return {
    role: 'student',
    courses: courses.map((course) => {
      const progress = summaryOf(user.id, course.id);
      return { ...courseRef(course.id), class: studentClass(user.id, course.id), hasThumbnail: course.hasThumbnail, progress, openLessons: activeLessons(course.id).filter((lesson) => statusOf(user.id, lesson) === 'open').map((lesson) => pick(lesson, ['id', 'title', 'position'])), lockedLessonCount: progress.totalLessons - progress.openedLessons };
    }),
    recentAttempts: db.attempts.filter((item) => item.studentId === user.id && lessonsById.has(item.lessonId)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 5).map((item) => {
      const lesson = lessonsById.get(item.lessonId);
      return { attemptId: item.id, lessonId: lesson.id, lessonTitle: lesson.title, courseName: courseRef(lesson.courseId).name, ...pick(item, ['score', 'maxScore', 'submittedAt']), isOpen: lesson.isActive && Boolean(openingFor(user.id, lesson)) };
    }),
  };
}
const DASHBOARDS = { admin: adminDashboard, teacher: teacherDashboard, student: studentDashboard };
route('GET', '/dashboard', ({ user }) => ({ data: DASHBOARDS[user.role](user) }));

function parseMultipart(raw, contentType) {
  const boundary = Buffer.from(`--${contentType.match(/boundary=(.+)$/)[1]}`);
  const upload = { fields: {} };
  let start = raw.indexOf(boundary);
  while (start !== -1) {
    const end = raw.indexOf(boundary, start + boundary.length);
    if (end === -1) break;
    const part = raw.subarray(start + boundary.length + 2, end - 2);
    const split = part.indexOf('\r\n\r\n');
    const head = part.subarray(0, split).toString();
    const body = part.subarray(split + 4);
    const filename = head.match(/filename="([^"]*)"/)?.[1];
    if (filename === undefined) upload.fields[head.match(/name="([^"]*)"/)[1]] = body.toString();
    else Object.assign(upload, { filename, type: head.match(/Content-Type: (.+)/)?.[1].trim() ?? 'application/octet-stream', body });
    start = end;
  }
  return upload;
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'FILE_TOO_LARGE', 'Tệp quá lớn.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://mock');
  if (url.pathname === '/health') return { status: 200, raw: { status: 'ok' } };
  if (req.method !== 'GET' && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(req.headers.origin ?? '')) throw new HttpError(403, 'INVALID_ORIGIN', 'Nguồn yêu cầu không hợp lệ.');
  const matched = routes.map((item) => ({ ...item, match: url.pathname.match(item.pattern) })).find(({ method, match }) => match && method === req.method);
  if (!matched) throw notFound();
  const sid = req.headers.cookie?.match(/__Host-sid=([^;]+)/)?.[1];
  const user = db.users.find(({ id }) => id === db.sessions.get(sid));
  if (!user && !matched.isPublic) throw new HttpError(401, 'UNAUTHENTICATED', 'Phiên đăng nhập đã hết hạn.');
  const raw = await readBody(req);
  const type = req.headers['content-type'] ?? '';
  const isMultipart = type.startsWith('multipart/form-data');
  return matched.handler({ ...matched.match.groups, req, res, user, sid, query: url.searchParams, upload: isMultipart ? parseMultipart(raw, type) : null, body: !isMultipart && raw.length ? JSON.parse(raw) : {} });
}

seed();
createServer(async (req, res) => {
  try {
    const result = await handle(req, res);
    if (!result) return res.writeHead(204).end();
    if (result.file) return res.writeHead(200, { 'Content-Type': result.type }).end(result.file);
    const { status = 200, raw, ...body } = result;
    return res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(raw ?? body));
  } catch (error) {
    if (!error.status) console.error(error);
    const { status = 500, code = 'INTERNAL', message, details } = error;
    return res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { code, message, details } }));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`API giả lập: http://localhost:${PORT} (admin, giaovien, huongdan, hocsinh / ${PASSWORD})`));
