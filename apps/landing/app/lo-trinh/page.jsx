import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import { PageSections } from '../../components/page-sections.jsx';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { RichText } from '../../components/rich-text.jsx';
import { Band, IconCard, PageHero, TrialCta } from '../../components/sections.jsx';
import { SiteLink } from '../../components/site-link.jsx';
import { pageMetadata } from '../../lib/page-metadata.js';
import { getSite } from '../../lib/public-api.js';

export async function generateMetadata() {
  const { path, general } = await getSite();
  return pageMetadata(path, general);
}

const Chips = ({ items }) => items.map((item, index) => <li key={index} className={styles.chip}>{item}</li>);

function Grades({ items }) {
  return (
    <ol className={styles.grades} style={{ '--columns': Math.min(items.length, 6), '--columns-small': Math.min(items.length, 3) }}>
      {items.map(({ label, title, link }, index) => (
        <li key={index}><SiteLink link={link} className={styles.grade}><span>{label}</span><strong>{title}</strong></SiteLink></li>
      ))}
    </ol>
  );
}

export default async function PathPage() {
  const { path } = await getSite();
  const { grades, skills, foundationNote } = path;
  const views = {
    foundation: Boolean(grades.length || skills.length || foundationNote) && (({ tone }) => (
      <Band id="nen-tang" tone={tone} title={path.foundationTitle} lead={path.foundationLead}>
        <div className={styles.stack}>
          {grades.length > 0 && <Grades items={grades} />}
          {foundationNote && <p className={styles.note}><RichText>{foundationNote}</RichText></p>}
          {skills.length > 0 && (
            <ul className={styles.threeColumns}>
              {skills.map(({ icon, title, text }, index) => <IconCard key={index} icon={icon} title={title}>{text}</IconCard>)}
            </ul>
          )}
        </div>
      </Band>
    )),
    tracks: path.tracks.length > 0 && (({ tone }) => (
      <Band id="chuyen-sau" tone={tone} title={path.tracksTitle} lead={path.tracksLead}>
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
    )),
    suggestions: path.suggestions.length > 0 && (({ tone }) => (
      <Band id="goi-y" tone={tone} title={path.suggestionsTitle} lead={path.suggestionsLead}>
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
    )),
    reasons: path.reasons.length > 0 && (({ tone }) => (
      <Band id="quan-trong" tone={tone} title={path.reasonsTitle}>
        <ul className={styles.threeColumns}>
          {path.reasons.map(({ icon, title, text }, index) => <IconCard key={index} icon={icon} title={title}>{text}</IconCard>)}
        </ul>
      </Band>
    )),
    blocks: path.blocks.length > 0 && (({ tone }) => <ExtraBlocks blocks={path.blocks} tone={tone} />),
    cta: () => <TrialCta content={path} />,
  };
  return (
    <>
      <PageHero eyebrow={path.eyebrow} title={path.title} lead={path.lead} image={path.image && <Picture name={path.image} eager />} buttons={path.buttons} />
      <PageSections sections={path.sections} views={views} />
    </>
  );
}
