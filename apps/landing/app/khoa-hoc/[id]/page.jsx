import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { APP_LINK, TRIAL_LINK } from '@mindtech/design-tokens/site-content.js';
import { CourseAfter, CourseFacts, CourseModules, CourseOutcomes } from '../../../components/course-curriculum.jsx';
import { CourseImage } from '../../../components/course-image.jsx';
import { ApiDownNotice } from '../../../components/notice.jsx';
import { PageSections } from '../../../components/page-sections.jsx';
import styles from '../../../components/page.module.css';
import { PageHero, TrialCta } from '../../../components/sections.jsx';
import { gradesOf, lengthOf, levelOf } from '../../../lib/group-courses.js';
import { pageMetadata } from '../../../lib/page-metadata.js';
import { getCourse, getSite } from '../../../lib/public-api.js';

const PARTS = [
  ['prerequisites', 'prerequisitesLabel'],
  ['overview', 'overviewLabel'],
];

export async function generateMetadata({ params }) {
  const [result, { courses, general }] = await Promise.all([getCourse(params.id), getSite()]);
  if (result.status !== 'ok') return pageMetadata(courses, general);
  const { name, description } = result.data;
  return { title: name, description: (description || general.description).slice(0, 160) || undefined };
}

export default async function CoursePage({ params }) {
  const [result, { courses: labels, general }] = await Promise.all([getCourse(params.id), getSite()]);
  if (result.status === 'not-found') notFound();
  if (result.status === 'error') {
    return (
      <section className={styles.band}>
        <div className={styles.inner}>
          <h1 className="sr-only">{labels.title}</h1>
          <ApiDownNotice />
        </div>
      </section>
    );
  }

  const course = result.data;
  const parts = PARTS.filter(([key]) => course[key]);
  const hasFacts = Boolean(course.audience || course.objectives || course.sessionCount);
  const facts = [levelOf(course), gradesOf(course), lengthOf(course)].filter(Boolean);
  const { outcomes = [], modules = [], foundation, nextSteps } = course.curriculum ?? {};
  const buttons = [
    { label: labels.trialLabel, link: TRIAL_LINK.replace('#', `?khoa=${course.id}#`) },
    { label: labels.loginLabel, link: APP_LINK },
  ].filter(({ label }) => label);
  const views = {
    info: (hasFacts || parts.length > 0) && (({ tone }) => (
      <section className={`${styles.band} ${tone ? styles[tone] : ''}`}>
        <div className={`${styles.inner} ${styles.stack}`}>
          <CourseFacts course={course} labels={labels} />
          {parts.length > 0 && (
            <div className={styles.parts}>
              {parts.map(([key, label]) => (
                <section key={key} className={styles.iconCard} aria-label={labels[label]}>
                  <h2 className={styles.cardTitle}>{labels[label]}</h2>
                  <p className={styles.text}>{course[key]}</p>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>
    )),
    outcomes: outcomes.length > 0 && (({ tone }) => <CourseOutcomes outcomes={outcomes} labels={labels} tone={tone} />),
    modules: modules.length > 0 && (({ tone }) => <CourseModules modules={modules} labels={labels} tone={tone} />),
    after: Boolean(foundation || nextSteps) && (({ tone }) => <CourseAfter foundation={foundation} nextSteps={nextSteps} labels={labels} tone={tone} />),
    cta: () => <TrialCta content={general} />,
  };
  // Khung mời theo cài đặt ẩn, hiện của trang Khóa học.
  const sections = [...['info', 'outcomes', 'modules', 'after'].map((key) => ({ key, isVisible: true })), ...labels.sections.filter(({ key }) => key === 'cta')];
  return (
    <>
      <div className={styles.crumb}>
        <div className={styles.inner}><Link href="/khoa-hoc" className={styles.back}><ChevronLeft size={20} aria-hidden="true" />{labels.title}</Link></div>
      </div>
      <PageHero eyebrow={course.category} title={course.name} facts={facts} lead={course.description} image={<CourseImage course={course} />} buttons={buttons} />
      <PageSections sections={sections} views={views} startTone="tinted" />
    </>
  );
}
