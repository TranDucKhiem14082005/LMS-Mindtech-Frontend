import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import { LinkButtons } from '../../components/link-buttons.jsx';
import { PageSections } from '../../components/page-sections.jsx';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { RichText } from '../../components/rich-text.jsx';
import { Band, IconCard, PageHead, TrialCta } from '../../components/sections.jsx';
import { splitParagraphs } from '../../lib/content.js';
import { pageMetadata } from '../../lib/page-metadata.js';
import { getSite } from '../../lib/public-api.js';

export async function generateMetadata() {
  const { about, general } = await getSite();
  return pageMetadata(about, general);
}

export default async function AboutPage() {
  const { about, general } = await getSite();
  const views = {
    story: Boolean(about.story || about.quote) && (({ tone }) => (
      <Band id="cau-chuyen" tone={tone} title={about.storyTitle} lead={about.storyLead}>
        <div className={styles.story}>
          {splitParagraphs(about.story).map((text, index) => <p key={index}><RichText>{text}</RichText></p>)}
          {about.quote && <p className={styles.quote}>{about.quote}</p>}
        </div>
      </Band>
    )),
    values: about.values.length > 0 && (({ tone }) => (
      <Band id="gia-tri" tone={tone} title={about.valuesTitle}>
        <ul className={styles.fourColumns}>
          {about.values.map(({ icon, title }, index) => <IconCard key={index} icon={icon} title={title} />)}
        </ul>
      </Band>
    )),
    blocks: about.blocks.length > 0 && (({ tone }) => <ExtraBlocks blocks={about.blocks} tone={tone} />),
    cta: () => <TrialCta content={general} />,
  };
  return (
    <>
      <section className={styles.band}>
        <div className={styles.inner}>
          <PageHead title={about.title} lead={about.lead} />
          <Picture name={about.image} className={styles.banner} eager />
          <LinkButtons buttons={about.buttons} first="primary" className={styles.centered} />
        </div>
      </section>
      <PageSections sections={about.sections} views={views} startTone="tinted" />
    </>
  );
}
