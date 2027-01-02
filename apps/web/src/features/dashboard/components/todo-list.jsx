import { ChevronRight, CircleCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { t, withCount } from '../../../i18n/i18n.js';
import styles from './todo-list.module.css';

const gradingItems = (role) => [
  { key: 'pendingEssays', text: t('câu tự luận chờ chấm'), action: t('Đọc bài và cho điểm'), to: `/${role}/grading` },
  { key: 'pendingSubmissions', text: t('sản phẩm chờ đánh giá'), action: t('Xem sản phẩm và nhận xét'), to: `/${role}/grading?tab=products` },
];
const ITEMS = [
  { key: 'pendingEnrollments', text: t('đăng ký chờ xử lý'), action: t('Xác nhận hoặc cấp quyền'), to: '/admin/enrollments?status=pending' },
  { key: 'confirmedEnrollments', text: t('đăng ký chờ cấp quyền'), action: t('Cấp quyền và xếp lớp'), to: '/admin/enrollments?status=confirmed' },
  { key: 'unassignedStudents', text: t('lượt học chưa xếp lớp'), action: t('Xếp lớp để học sinh thấy bài'), to: '/admin/enrollments?unassigned=true' },
  { key: 'newConsultations', text: t('yêu cầu học thử mới'), action: t('Gọi lại cho phụ huynh'), to: '/admin/consultations?status=new' },
  { key: 'classesWithoutTeacher', text: t('lớp chưa có giáo viên'), action: t('Sửa lớp để giao giáo viên'), to: '/admin/classes?needs=teacher' },
  ...gradingItems('admin'),
];
export const TEACHER_TODO = gradingItems('teacher');

export function TodoList({ todo, types = ITEMS }) {
  const items = types.filter(({ key }) => todo[key] > 0);
  if (items.length === 0) {
    return (
      <p className={styles.done}>
        <CircleCheck size={24} aria-hidden="true" />
        {t('Không còn việc cần xử lý.')}
      </p>
    );
  }
  return (
    <ul className={styles.list}>
      {items.map(({ key, text, action, to }) => (
        <li key={key} className={styles.item}>
          <Link to={to} className={styles.link}>
            <span className={styles.count}>{todo[key]}</span>
            <span className={styles.text}>
              {' '}
              <span className={styles.name}>{withCount(text, todo[key])}</span>
              <span className={styles.action}>{action}</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
