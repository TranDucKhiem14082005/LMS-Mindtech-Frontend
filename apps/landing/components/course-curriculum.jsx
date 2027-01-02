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

export function CourseFacts({ course, labels }) {
  const duration = durationOf(course);
  if (!course.audience && !duration && !course.objectives) return null;
  return (
    <dl className={styles.facts}>
      <Fact icon={Users} tone="navy" label={labels.audienceLabel}>{course.audience}</Fact>
      <Fact icon={Clock} tone="green" label={labels.durationLabel}>{duration}</Fact>
      <Fact icon={Target} tone="gold" label={labels.objectivesLabel}>{course.objectives}</Fact>
    </dl>
  );
}

export function CourseOutcomes({ outcomes, labels, tone }) {
  return (
    <Band id="chuan-dau-ra" tone={tone} title={labels.outcomesTitle} lead={labels.outcomesLead}>
      <ul className={styles.outcomes}>
        {outcomes.map((text) => (
          <li key={text}><CircleCheck size={24} aria-hidden="true" /><span>{text}</span></li>
        ))}
      </ul>
    </Band>
  );
}

export function CourseModules({ modules, labels, tone }) {
  return (
    <Band id="noi-dung" tone={tone} title={labels.modulesTitle} lead={labels.modulesLead}>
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
                <span><strong>{labels.outputLabel}:</strong> {item.output}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </Band>
  );
}

export function CourseAfter({ foundation, nextSteps, labels, tone }) {
  return (
    <Band id="hoc-tiep" tone={tone} title={labels.afterTitle}>
      <dl className={styles.after}>
        <Fact icon={Star} tone="gold" label={labels.foundationLabel}>{foundation}</Fact>
        <Fact icon={Rocket} tone="navy" label={labels.nextLabel}>{nextSteps}</Fact>
      </dl>
    </Band>
  );
}
