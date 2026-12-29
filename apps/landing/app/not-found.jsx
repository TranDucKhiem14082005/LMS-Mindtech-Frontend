import Link from 'next/link';
import styles from '../components/page.module.css';

export const metadata = { title: 'Không tìm thấy trang' };

export default function NotFound() {
  return (
    <section className={styles.band}>
      <div className={styles.inner}>
        <h1 className={styles.pageTitle}>Không tìm thấy trang</h1>
        <p className={styles.lead}>Đường dẫn không đúng hoặc khóa học không còn công khai.</p>
        <div className={styles.actions}>
          <Link href="/khoa-hoc" className={styles.button}>
            Xem khóa học
          </Link>
        </div>
      </div>
    </section>
  );
}
