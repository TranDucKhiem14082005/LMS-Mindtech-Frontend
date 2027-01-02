import { programLink } from '@mindtech/design-tokens/site-content.js';
import { Lightbulb } from 'lucide-react';
import Link from 'next/link';
import { CourseGrid } from '../components/course-card.jsx';
import { ExtraBlocks } from '../components/extra-blocks.jsx';
import { LinkButtons } from '../components/link-buttons.jsx';
import { ApiDownNotice, Notice } from '../components/notice.jsx';
import { PageSections } from '../components/page-sections.jsx';
import styles from '../components/page.module.css';
import { Picture } from '../components/picture.jsx';
import { Band, IconCard, TrialCta } from '../components/sections.jsx';
import { SiteLink } from '../components/site-link.jsx';
import { pickFeatured } from '../lib/group-courses.js';
import { iconOf } from '../lib/icons.js';
import { pageMetadata } from '../lib/page-metadata.js';
import { getCourses, getSite } from '../lib/public-api.js';
import { visibleSections } from '../lib/sections.js';

export async function generateMetadata() {
  const { home, general } = await getSite();
  return pageMetadata({ ...home, title: general.siteName }, general);
}

function Strengths({ items, tone, isFirst }) {
  const list = (
    <ul className={`${styles.strengths} ${isFirst ? styles.overlap : ''}`} style={{ '--columns': Math.min(items.length, 4), '--columns-small': Math.min(items.length, 2) }}>
      {items.map(({ icon, title }, index) => {
        const Icon = iconOf(icon);
        return <li key={index}><Icon size={28} aria-hidden="true" />{title}</li>;
      })}
    </ul>
  );
  if (isFirst) return <section className={styles.inner}>{list}</section>;
  return <section className={`${styles.band} ${styles.compact} ${tone ? styles[tone] : ''}`}><div className={styles.inner}>{list}</div></section>;
}

function Hero({ title, highlight, lead, image, buttons }) {
  const shape = image === 'hero' ? '' : image ? styles.heroPhoto : styles.heroPlain;
  return (
    <section className={`${styles.hero} ${shape}`}>
      <Picture name={image} className={styles.heroImage} eager />
      <div className={styles.inner}>
        <div className={styles.heroText}>
          <h1 className={styles.heroTitle}>{title} {highlight && <span className={styles.mark}>{highlight}</span>}</h1>
          {lead && <p className={styles.lead}>{lead}</p>}
          <LinkButtons buttons={buttons} rest="primary" />
        </div>
      </div>
    </section>
  );
}

function FeaturedCourses({ result, featured, labels, button }) {
  if (result.status !== 'ok') return <ApiDownNotice />;
  if (result.data.length === 0) return <Notice title={labels.emptyTitle}>{labels.emptyText}</Notice>;
  return (
    <>
      <CourseGrid courses={featured} moreLabel={labels.moreLabel} />
      {button && result.meta.total > featured.length && <p className={styles.center}><Link href="/khoa-hoc" className={styles.button}>{button}</Link></p>}
    </>
  );
}

export default async function HomePage() {
  const [result, { home, courses, general }] = await Promise.all([getCourses({ pageSize: 100 }), getSite()]);
  const featured = result.status === 'ok' ? pickFeatured(result.data, home.featured) : [];
  const views = {
    strengths: home.strengths.length > 0 && ((place) => <Strengths items={home.strengths} {...place} />),
    concerns: home.concerns.length > 0 && (({ tone }) => (
      <Band id="vi-sao" tone={tone} title={home.concernsTitle} lead={home.concernsLead}>
        <ul className={styles.twoColumns}>
          {home.concerns.map(({ icon, title, text, answer }, index) => (
            <IconCard key={index} icon={icon} title={title} footer={answer && <p className={styles.answer}><Lightbulb size={24} aria-hidden="true" />{answer}</p>}>{text}</IconCard>
          ))}
        </ul>
      </Band>
    )),
    programs: home.programs.length > 0 && (({ tone }) => (
      <Band id="chuong-trinh" tone={tone} title={home.programsTitle} lead={home.programsLead}>
        <ul className={styles.threeColumns}>
          {home.programs.map(({ name, tagline, image, text, link }, index) => (
            <li key={index} className={styles.program}>
              <Picture name={image} className={styles.programImage} />
              <div className={styles.programBody}>
                <h3 className={styles.cardTitle}><SiteLink link={link || programLink(name)}>{name}</SiteLink></h3>
                {tagline && <p className={styles.tagline}>{tagline}</p>}
                {text && <p>{text}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Band>
    )),
    courses: ({ tone }) => (
      <Band id="khoa-hoc" tone={tone} title={home.coursesTitle}>
        <FeaturedCourses result={result} featured={featured} labels={courses} button={home.coursesButton} />
      </Band>
    ),
    learning: home.learning.length > 0 && (({ tone }) => (
      <Band id="cach-hoc" tone={tone} title={home.learningTitle} lead={home.learningLead}>
        <ul className={styles.threeColumns}>
          {home.learning.map(({ icon, title, text }, index) => <IconCard key={index} icon={icon} title={title}>{text}</IconCard>)}
        </ul>
        <LinkButtons buttons={home.learningButtons} first="primary" className={styles.centered} />
      </Band>
    )),
    blocks: home.blocks.length > 0 && (({ tone }) => <ExtraBlocks blocks={home.blocks} tone={tone} />),
    cta: () => <TrialCta content={general} />,
  };
  const startTone = visibleSections(home.sections, views)[0] === 'strengths' ? '' : 'tinted';
  return (
    <>
      <Hero {...home} />
      <PageSections sections={home.sections} views={views} startTone={startTone} />
    </>
  );
}
