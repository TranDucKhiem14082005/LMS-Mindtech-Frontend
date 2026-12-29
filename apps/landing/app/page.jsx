import Link from 'next/link';
import { BookOpen, CirclePlay, ClipboardCheck, Compass, Gamepad2, HeartHandshake, Hammer, Lightbulb, Route, Users } from 'lucide-react';
import { CourseGrid } from '../components/course-card.jsx';
import { ApiDownNotice, Notice } from '../components/notice.jsx';
import styles from '../components/page.module.css';
import { Picture } from '../components/picture.jsx';
import { Band, IconCard, TrialCta } from '../components/sections.jsx';
import { APP_URL } from '../lib/config.js';
import { CATEGORIES, TRIAL_HREF } from '../lib/content.js';
import { groupCourses } from '../lib/group-courses.js';
import { getCourses } from '../lib/public-api.js';

export const dynamic = 'force-dynamic';

const STRENGTHS = [
  [Users, 'Lớp nhỏ'],
  [HeartHandshake, 'Giáo viên tận tâm'],
  [Route, 'Lộ trình theo tuổi'],
  [Hammer, 'Dạy theo dự án'],
];
const CONCERNS = [
  { icon: Gamepad2, title: 'Thói quen công nghệ', worry: 'Con đang dùng công nghệ chủ yếu để giải trí, chưa định hướng học tập tích cực.', answerIcon: Lightbulb, answer: 'MindTech giúp con biến công nghệ thành công cụ học tập và sáng tạo.' },
  { icon: Compass, title: 'Lựa chọn lộ trình', worry: 'Phụ huynh chưa biết lựa chọn Scratch, Python, Robotics, AI hay lộ trình phù hợp cho con.', answerIcon: Route, answer: 'MindTech xây dựng lộ trình cá nhân hóa rõ ràng theo độ tuổi và năng lực.' },
];
const LEARNING = [
  [BookOpen, 'Học theo lộ trình', 'Mỗi khóa học là một danh sách bài theo thứ tự. Học sinh luôn biết mình đang ở đâu.'],
  [CirclePlay, 'Giáo viên mở từng bài', 'Bài học được mở khi đến lượt, có văn bản, hình ảnh, video và hướng dẫn thực hành.'],
  [ClipboardCheck, 'Ôn tập sau mỗi bài', 'Làm câu hỏi, xem kết quả ngay và làm lại bao nhiêu lần cũng được.'],
];

export default async function HomePage() {
  const result = await getCourses({ pageSize: 100 });
  const featured = result.status === 'ok' ? groupCourses(result.data).slice(0, 6).map(({ items }) => items[0]) : [];
  return (
    <>
      <section className={styles.hero}>
        <Picture name="hero" className={styles.heroImage} eager />
        <div className={styles.inner}>
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>Công nghệ <span className={styles.mark}>dành cho tương lai</span></h1>
            <p className={styles.lead}>MindTech đồng hành giúp học sinh phát triển kỹ năng số, lập trình, AI & Robotics qua trải nghiệm dự án thực tế.</p>
            <div className={styles.actions}>
              <Link href={TRIAL_HREF} className={`${styles.button} ${styles.gold}`}>Đăng ký học thử</Link>
              <Link href="/lo-trinh" className={`${styles.button} ${styles.primary}`}>Xem lộ trình học</Link>
            </div>
          </div>
        </div>
      </section>
      <section className={styles.inner} aria-label="Điểm mạnh của MindTech">
        <ul className={styles.strengths}>
          {STRENGTHS.map(([Icon, label]) => (
            <li key={label}><Icon size={28} aria-hidden="true" />{label}</li>
          ))}
        </ul>
      </section>
      <Band id="vi-sao" title="Vì sao phụ huynh chọn MindTech?" lead="Thấu hiểu nỗi băn khoăn của phụ huynh">
        <ul className={styles.twoColumns}>
          {CONCERNS.map(({ icon: Icon, title, worry, answerIcon: AnswerIcon, answer }) => (
            <li key={title} className={styles.iconCard}>
              <span className={styles.circle}><Icon size={28} aria-hidden="true" /></span>
              <h3 className={styles.cardTitle}>{title}</h3>
              <p>{worry}</p>
              <p className={styles.answer}><AnswerIcon size={24} aria-hidden="true" />{answer}</p>
            </li>
          ))}
        </ul>
      </Band>
      <Band id="chuong-trinh" tone="tinted" title="Khám phá chương trình học" lead="Bắt đầu từ nền tảng kỹ năng số, sau đó chọn nhánh chuyên sâu theo sở thích, độ tuổi và năng lực.">
        <ul className={styles.threeColumns}>
          {CATEGORIES.map(({ name, tagline, image, text }) => (
            <li key={name} className={styles.program}>
              <Picture name={image} className={styles.programImage} />
              <div className={styles.programBody}>
                <h3 className={styles.cardTitle}><Link href={`/khoa-hoc?nhom=${encodeURIComponent(name)}`}>{name}</Link></h3>
                <p className={styles.tagline}>{tagline}</p>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>
      <Band id="khoa-hoc" title="Khóa học tại MindTech">
        {result.status !== 'ok' ? (
          <ApiDownNotice />
        ) : result.data.length === 0 ? (
          <Notice title="Danh sách đang được cập nhật">Các khóa học sẽ sớm có tại đây.</Notice>
        ) : (
          <>
            <CourseGrid courses={featured} />
            {result.meta.total > featured.length && (
              <p className={styles.center}><Link href="/khoa-hoc" className={styles.button}>Xem tất cả {result.meta.total} khóa học</Link></p>
            )}
          </>
        )}
      </Band>
      <Band id="cach-hoc" tone="tinted" title="Cách học trên hệ thống" lead="Học sinh của MindTech xem bài, thực hành và ôn tập trực tuyến bằng tài khoản do trung tâm cấp.">
        <ul className={styles.threeColumns}>
          {LEARNING.map(([icon, title, text]) => <IconCard key={title} icon={icon} title={title}>{text}</IconCard>)}
        </ul>
        <p className={styles.center}><a href={APP_URL} className={`${styles.button} ${styles.primary}`}>Vào học</a></p>
      </Band>
      <TrialCta />
    </>
  );
}
