import { lazy } from 'react';
import { AdminLayout } from '../components/admin-layout.jsx';
import { TopbarLayout } from '../components/topbar-layout.jsx';
import { t } from '../i18n/i18n.js';
import { LoginPage } from '../pages/login-page.jsx';
import { RegisterPage } from '../pages/register-page.jsx';
import { NotFoundPage } from '../pages/not-found-page.jsx';
import { HomeRedirect, RequireRole } from './guards.jsx';
import { RouteError } from './route-error.jsx';

const page = (load, name) => {
  const Page = lazy(() => load().then((module) => ({ default: module[name] })));
  return <Page />;
};

const account = () => import('../pages/account/index.js');

// Tải sẵn nhóm trang tài khoản cùng lúc với trang của vai trò để lần đầu mở không phải chờ.
const withAccount = (load) => () => {
  account().catch(() => {});
  return load();
};
const admin = withAccount(() => import('../pages/admin/index.js'));
const teacher = withAccount(() => import('../pages/teacher/index.js'));
const student = withAccount(() => import('../pages/student/index.js'));

const ACCOUNT_ROUTES = [
  { path: 'profile', element: page(account, 'ProfilePage') },
  { path: 'settings', element: page(account, 'SettingsPage') },
  { path: 'notifications', element: page(account, 'NotificationsPage') },
];

const TEACHER_NAV = [
  { to: '/teacher', label: t('Tổng quan'), end: true },
  { to: '/teacher/calendar', label: t('Lịch dạy') },
  { to: '/teacher/courses', label: t('Khóa học') },
  { to: '/teacher/grading', label: t('Chấm bài') },
];
const STUDENT_NAV = [
  { to: '/student', label: t('Trang chủ'), end: true },
  { to: '/student/calendar', label: t('Lịch học') },
  { to: '/student/courses', label: t('Khóa học') },
  { to: '/student/progress', label: t('Kết quả của em'), also: /^\/student\/courses\/[^/]+\/progress/ },
];

export const routes = [
  {
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomeRedirect /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      {
        path: '/admin',
        element: (
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        ),
        children: [
          { index: true, element: page(admin, 'DashboardPage') },
          { path: 'users', element: page(admin, 'UsersPage') },
          { path: 'users/new', element: page(admin, 'UserCreatePage') },
          { path: 'users/:userId', element: page(admin, 'UserDetailPage') },
          { path: 'courses', element: page(admin, 'CoursesPage') },
          { path: 'courses/new', element: page(admin, 'CourseCreatePage') },
          { path: 'courses/:courseId', element: page(admin, 'CourseDetailPage') },
          { path: 'courses/:courseId/edit', element: page(admin, 'CourseEditPage') },
          { path: 'courses/:courseId/classes/:classId', element: page(admin, 'ClassDetailPage') },
          { path: 'courses/:courseId/students/:studentId', element: page(admin, 'StudentProgressPage') },
          { path: 'classes', element: page(admin, 'ClassesPage') },
          { path: 'lessons', element: page(admin, 'LessonsPage') },
          { path: 'lessons/:lessonId', element: page(admin, 'LessonEditorPage') },
          { path: 'grading', element: page(admin, 'GradingPage') },
          { path: 'enrollments', element: page(admin, 'EnrollmentsPage') },
          { path: 'consultations', element: page(admin, 'ConsultationsPage') },
          { path: 'site', element: page(admin, 'SiteContentPage') },
          { path: 'audit-logs', element: page(admin, 'AuditLogsPage') },
          ...ACCOUNT_ROUTES,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        path: '/teacher',
        element: (
          <RequireRole role="teacher">
            <TopbarLayout nav={TEACHER_NAV} wide />
          </RequireRole>
        ),
        children: [
          { index: true, element: page(teacher, 'DashboardPage') },
          { path: 'calendar', element: page(teacher, 'CalendarPage') },
          { path: 'courses', element: page(teacher, 'CoursesPage') },
          { path: 'courses/:courseId', element: page(teacher, 'CoursePage') },
          { path: 'courses/:courseId/students/:studentId', element: page(teacher, 'StudentProgressPage') },
          { path: 'classes/:classId', element: page(teacher, 'ClassPage') },
          { path: 'lessons/:lessonId', element: page(teacher, 'LessonPage') },
          { path: 'grading', element: page(teacher, 'GradingPage') },
          ...ACCOUNT_ROUTES,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        path: '/student',
        element: (
          <RequireRole role="student">
            <TopbarLayout nav={STUDENT_NAV} />
          </RequireRole>
        ),
        children: [
          { index: true, element: page(student, 'DashboardPage') },
          { path: 'calendar', element: page(student, 'CalendarPage') },
          { path: 'courses', element: page(student, 'CoursesPage') },
          { path: 'courses/register', element: page(student, 'CourseRegisterPage') },
          { path: 'courses/:courseId', element: page(student, 'CoursePage') },
          { path: 'courses/:courseId/progress', element: page(student, 'CourseProgressPage') },
          { path: 'courses/:courseId/progress/:lessonId', element: page(student, 'LessonResultPage') },
          { path: 'progress', element: page(student, 'ProgressPage') },
          { path: 'lessons/:lessonId', element: page(student, 'LessonPage') },
          { path: 'lessons/:lessonId/quiz', element: page(student, 'QuizPage') },
          { path: 'lessons/:lessonId/attempts', element: page(student, 'AttemptsPage') },
          { path: 'attempts/:attemptId', element: page(student, 'AttemptPage') },
          ...ACCOUNT_ROUTES,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage standalone /> },
    ],
  },
];
