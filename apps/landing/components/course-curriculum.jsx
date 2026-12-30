import { CircleCheck, Clock, PackageCheck, Rocket, Star, Target, Users } from 'lucide-react';
import { durationOf, sessionsOf } from '../lib/group-courses.js';
import styles from './course-curriculum.module.css';
import { Band } from './sections.jsx';

function Fact({ icon: Icon, tone, label, children }) {
  if (!children) return null;
  return (
    <div className={`${styles.fact} ${styles[tone]}`}>
      <span className={styles.icon}><Icon size={28} aria-hidden="true" /></span>
      <div>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}

export function CourseFacts({ course }) {
  const duration = durationOf(course);
  if (!course.audience && !duration && !course.objectives) return null;
  return (
    <dl className={styles.facts}>
      <Fact icon={Users} tone="navy" label="Đối tượng">{course.audience}</Fact>
      <Fact icon={Clock} tone="green" label="Thời lượng">{duration}</Fact>
      <Fact icon={Target} tone="gold" label="Mục tiêu">{course.objectives}</Fact>
    </dl>
  );
}

export function CourseCurriculum({ curriculum }) {
  const { outcomes, modules, foundation, nextSteps } = curriculum;
  return (
    <>
      {outcomes.length > 0 && (
        <Band id="chuan-dau-ra" title="Chuẩn đầu ra cuối khóa" lead="Những điều học sinh làm được sau khi học xong.">
          <ul className={styles.outcomes}>
            {outcomes.map((text) => (
              <li key={text}><CircleCheck size={24} aria-hidden="true" /><span>{text}</span></li>
            ))}
          </ul>
        </Band>
      )}
      {modules.length > 0 && (
        <Band tone="tinted" id="noi-dung" title="Nội dung theo nhóm buổi" lead="Nội dung học và sản phẩm đầu ra của từng nhóm buổi.">
          <ol className={styles.modules}>
            {modules.map((item, index) => (
              <li key={`${item.fromSession}-${item.title}`} className={styles.module}>
                <div className={styles.moduleHead}>
                  <span className={styles.number} aria-hidden="true">{index + 1}</span>
                  <div>
                    <p className={styles.sessions}>{sessionsOf(item)}</p>
                    <h3 className={styles.moduleTitle}>{item.title}</h3>
                  </div>
                </div>
                {item.content && <p>{item.content}</p>}
                {item.output && (
                  <p className={styles.output}>
                    <PackageCheck size={22} aria-hidden="true" />
                    <span><strong>Đầu ra:</strong> {item.output}</span>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Band>
      )}
      {(foundation || nextSteps) && (
        <Band id="hoc-tiep" title="Sau khóa học">
          <dl className={styles.after}>
            <Fact icon={Star} tone="gold" label="Nền tảng chính">{foundation}</Fact>
            <Fact icon={Rocket} tone="navy" label="Gợi ý học tiếp">{nextSteps}</Fact>
          </dl>
        </Band>
      )}
    </>
  );
}
