import { useId } from 'react';
import { CircleCheck, Clock, PackageCheck, Rocket, Star, Target, Users } from 'lucide-react';
import { t } from '../../../i18n/i18n.js';
import { formatLength, formatSessions } from '../../../utils/format.js';
import styles from './course-curriculum.module.css';

function Block({ title, children }) {
  const id = useId();
  return (
    <section className={styles.block} aria-labelledby={id}>
      <h3 id={id} className={styles.title}>
        {title}
      </h3>
      {children}
    </section>
  );
}

function IconList({ items, className }) {
  const shown = items.filter(([, , text]) => text);
  if (shown.length === 0) return null;
  return (
    <dl className={className}>
      {shown.map(([Icon, label, text]) => (
        <div key={label} className={styles.fact}>
          <span className={styles.icon}>
            <Icon size={22} aria-hidden="true" />
          </span>
          <div>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

function ModuleCard({ item, index }) {
  return (
    <li className={styles.module}>
      <div className={styles.moduleHead}>
        <span className={styles.number} aria-hidden="true">
          {index + 1}
        </span>
        <div>
          <p className={styles.sessions}>{formatSessions(item)}</p>
          <h4 className={styles.moduleTitle}>{item.title}</h4>
        </div>
      </div>
      {item.content && <p>{item.content}</p>}
      {item.output && (
        <p className={styles.output}>
          <PackageCheck size={20} aria-hidden="true" />
          <span>
            <strong>{t('Đầu ra:')}</strong> {item.output}
          </span>
        </p>
      )}
    </li>
  );
}

export const hasCurriculum = ({ sessionCount, curriculum }) =>
  Boolean(sessionCount || curriculum?.outcomes.length || curriculum?.modules.length || curriculum?.foundation || curriculum?.nextSteps);

export function CourseCurriculum({ course, showModules = true }) {
  const { outcomes = [], modules = [], foundation, nextSteps } = course.curriculum ?? {};
  return (
    <div className={styles.curriculum}>
      <IconList
        className={styles.facts}
        items={[
          [Users, t('Đối tượng', { context: 'course' }), course.audience],
          [Clock, t('Thời lượng'), formatLength(course)],
          [Target, t('Mục tiêu'), course.objectives],
        ]}
      />
      {outcomes.length > 0 && (
        <Block title={t('Chuẩn đầu ra cuối khóa')}>
          <ul className={styles.outcomes}>
            {outcomes.map((text) => (
              <li key={text}>
                <CircleCheck size={22} aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}
      {showModules && modules.length > 0 && (
        <Block title={t('Nội dung theo nhóm buổi')}>
          <ol className={styles.modules}>
            {modules.map((item, index) => (
              <ModuleCard key={`${item.fromSession}-${item.title}`} item={item} index={index} />
            ))}
          </ol>
        </Block>
      )}
      {(foundation || nextSteps) && (
        <Block title={t('Sau khóa học')}>
          <IconList
            className={styles.after}
            items={[
              [Star, t('Nền tảng chính'), foundation],
              [Rocket, t('Gợi ý học tiếp'), nextSteps],
            ]}
          />
        </Block>
      )}
    </div>
  );
}
