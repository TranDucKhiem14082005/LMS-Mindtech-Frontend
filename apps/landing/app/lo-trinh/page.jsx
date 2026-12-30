import Link from 'next/link';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { RichText } from '../../components/rich-text.jsx';
import { Band, IconCard, PageHero, TrialCta } from '../../components/sections.jsx';
import { DIGITAL_FLUENCY_GRADES, TRIAL_HREF } from '../../lib/content.js';
import { getSite } from '../../lib/public-api.js';

export const metadata = { title: 'Lộ trình học', description: 'Lộ trình học công nghệ cho học sinh từ 9 đến 16 tuổi tại MindTech.' };

const Chips = ({ items }) => items.map((item, index) => <li key={index} className={styles.chip}>{item}</li>);

export default async function PathPage() {
  const { path } = await getSite();
  return (
    <>
      <PageHero eyebrow={path.eyebrow} title={path.title} lead={path.lead} image={<Picture name={path.image} eager />}>
        <Link href={TRIAL_HREF} className={`${styles.button} ${styles.gold}`}>Nhận tư vấn lộ trình học</Link>
      </PageHero>
      <Band id="nen-tang" title={path.foundationTitle} lead={path.foundationLead}>
        <ol className={styles.grades}>
          {DIGITAL_FLUENCY_GRADES.map((grade) => (
            <li key={grade}><Link href={`/khoa-hoc?q=${encodeURIComponent(`Digital Fluency ${grade}`)}`}><span>Lớp {grade}</span><strong>DF{grade}</strong></Link></li>
          ))}
        </ol>
        {path.foundationNote && <p className={styles.note}><RichText>{path.foundationNote}</RichText></p>}
        <ul className={`${styles.threeColumns} ${styles.spaced}`}>
          {path.skills.map(({ icon, title, text }, index) => <IconCard key={index} icon={icon} title={title}>{text}</IconCard>)}
        </ul>
      </Band>
      {path.tracks.length > 0 && (
        <Band id="chuyen-sau" tone="tinted" title={path.tracksTitle} lead={path.tracksLead}>
          <ul className={styles.threeColumns}>
            {path.tracks.map(({ name, image, courses, text }, index) => (
              <li key={index} className={styles.program}>
                <Picture name={image} className={styles.programImage} />
                <div className={styles.programBody}>
                  <h3 className={styles.cardTitle}>{name}</h3>
                  {courses.length > 0 && <ul className={styles.chips}><Chips items={courses} /></ul>}
                  {text && <p>{text}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Band>
      )}
      {path.suggestions.length > 0 && (
        <Band id="goi-y" title={path.suggestionsTitle} lead={path.suggestionsLead}>
          <ul className={styles.threeColumns}>
            {path.suggestions.map(({ title, base, options, text }, index) => (
              <li key={index} className={styles.iconCard}>
                <h3 className={styles.cardTitle}>{title}</h3>
                <ul className={styles.chips}>
                  <li className={styles.chipStrong}>{base}</li>
                  <Chips items={options} />
                </ul>
                {text && <p>{text}</p>}
              </li>
            ))}
          </ul>
        </Band>
      )}
      {path.reasons.length > 0 && (
        <Band id="quan-trong" tone="tinted" title={path.reasonsTitle}>
          <ul className={styles.threeColumns}>
            {path.reasons.map(({ icon, title, text }, index) => <IconCard key={index} icon={icon} title={title}>{text}</IconCard>)}
          </ul>
        </Band>
      )}
      <ExtraBlocks blocks={path.blocks} />
      <TrialCta content={path} />
    </>
  );
}
