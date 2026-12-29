import Link from 'next/link';
import { GraduationCap, MessagesSquare, Rocket, Search, ShieldCheck, Sparkles, Presentation, Target } from 'lucide-react';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { Band, IconCard, PageHero, TrialCta } from '../../components/sections.jsx';
import { FLUENCY_SKILLS, SUGGESTED_PATHS, TRACKS, TRIAL_HREF } from '../../lib/content.js';

export const metadata = { title: 'Lộ trình học', description: 'Lộ trình học công nghệ cho học sinh từ 9 đến 16 tuổi tại MindTech.' };

const SKILL_ICONS = [ShieldCheck, Search, Presentation, MessagesSquare, Sparkles];
const REASONS = [
  [GraduationCap, 'Học tập phù hợp với lứa tuổi', 'Mỗi độ tuổi có năng lực học tập, nhu cầu sử dụng công nghệ và cách tiếp nhận khái niệm khác nhau.'],
  [Target, 'Nền tảng vững chắc trước khi học chuyên sâu', 'Học sinh không chỉ học cách sử dụng phần mềm, mà còn biết cách tìm kiếm, đánh giá thông tin và tạo ra các sản phẩm số.'],
  [Rocket, 'Phát triển thế mạnh cá nhân', 'Có học sinh có thế mạnh về lập trình, có em yêu thích robotics, trong khi những em khác lại quan tâm đến thiết kế, AI hoặc sáng tạo số.'],
];

export default function PathPage() {
  return (
    <>
      <PageHero eyebrow="Dành cho học sinh từ 9-16 tuổi" title="Lộ trình học tại MindTech" lead="Giúp học sinh xây dựng nền tảng kỹ năng số vững chắc, đồng thời phát triển theo sở thích và thế mạnh riêng." image={<Picture name="robotics" eager />}>
        <Link href={TRIAL_HREF} className={`${styles.button} ${styles.gold}`}>Nhận tư vấn lộ trình học</Link>
      </PageHero>
      <Band id="nen-tang" title="1. Nhánh nền tảng: Năng lực số - Digital Fluency" lead="Trước khi học sâu hơn về lập trình, robotics hay AI, học sinh cần có kỹ năng số phù hợp với lứa tuổi.">
        <ol className={styles.grades}>
          {[4, 5, 6, 7, 8, 9].map((grade) => (
            <li key={grade}><Link href={`/khoa-hoc?q=${encodeURIComponent(`Digital Fluency ${grade}`)}`}><span>Lớp {grade}</span><strong>DF{grade}</strong></Link></li>
          ))}
        </ol>
        <p className={styles.note}>Học sinh nên học <strong>Digital Fluency theo đúng cấp lớp</strong> để xây dựng nền tảng kỹ năng số vững chắc và bền vững.</p>
        <ul className={styles.threeColumns}>
          {FLUENCY_SKILLS.map(([title, text], index) => <IconCard key={title} icon={SKILL_ICONS[index]} title={title}>{text}</IconCard>)}
        </ul>
      </Band>
      <Band id="chuyen-sau" tone="tinted" title="2. Nhánh phát triển theo kỹ năng và sở thích" lead="Sau khi có nền tảng, học sinh chọn hướng phù hợp với năng lực, cấp lớp và sở thích cá nhân.">
        <ul className={styles.threeColumns}>
          {TRACKS.map(({ name, image, courses, text }) => (
            <li key={name} className={styles.program}>
              <Picture name={image} className={styles.programImage} />
              <div className={styles.programBody}>
                <h3 className={styles.cardTitle}>{name}</h3>
                <ul className={styles.chips}>{courses.map((course) => <li key={course} className={styles.chip}>{course}</li>)}</ul>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>
      <Band id="goi-y" title="Lộ trình học gợi ý" lead="Một khóa Digital Fluency theo cấp lớp, kết hợp với một vài khóa chuyên sâu dựa trên sở thích của học sinh.">
        <ul className={styles.threeColumns}>
          {SUGGESTED_PATHS.map(({ grade, base, options, text }) => (
            <li key={grade} className={styles.iconCard}>
              <h3 className={styles.cardTitle}>Ví dụ cho học sinh lớp {grade}</h3>
              <ul className={styles.chips}>
                <li className={styles.chipStrong}>{base}</li>
                {options.map((option) => <li key={option} className={styles.chip}>{option}</li>)}
              </ul>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </Band>
      <Band id="quan-trong" tone="tinted" title="Vì sao lộ trình học lại quan trọng?">
        <ul className={styles.threeColumns}>
          {REASONS.map(([icon, title, text]) => <IconCard key={title} icon={icon} title={title}>{text}</IconCard>)}
        </ul>
      </Band>
      <TrialCta title="Bố mẹ không biết con mình nên bắt đầu từ đâu?" text="MindTech sẽ tư vấn lộ trình học phù hợp dựa trên cấp lớp, năng lực hiện tại và sở thích cá nhân của từng học sinh." />
    </>
  );
}
