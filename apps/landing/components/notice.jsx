import styles from './page.module.css';

export function Notice({ title, children }) {
  return (
    <div className={styles.notice}>
      <p className={styles.noticeTitle}>{title}</p>
      {children && <p>{children}</p>}
    </div>
  );
}

export const ApiDownNotice = () => <Notice title="Chưa tải được danh sách khóa học">Hệ thống đang bận. Vui lòng tải lại trang sau ít phút.</Notice>;
