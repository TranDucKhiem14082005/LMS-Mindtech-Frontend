import Link from 'next/link';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { RichText } from '../../components/rich-text.jsx';
import { Band, IconCard, TrialCta } from '../../components/sections.jsx';
import { splitParagraphs } from '../../lib/content.js';
import { getSite } from '../../lib/public-api.js';

export const metadata = { title: 'Giới thiệu', description: 'Câu chuyện thành lập và giá trị mà MindTech theo đuổi.' };

export default async function AboutPage() {
  const { about, general } = await getSite();
  return (
    <>
      <section className={styles.band}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <h1 className={styles.pageTitle}>{about.title}</h1>
            {about.lead && <p className={styles.lead}>{about.lead}</p>}
          </div>
          <Picture name={about.image} className={styles.banner} eager />
          <div className={`${styles.actions} ${styles.centered}`}>
            <Link href="/lo-trinh" className={`${styles.button} ${styles.primary}`}>Xem lộ trình học</Link>
            <Link href="/lien-he" className={styles.button}>Liên hệ MindTech</Link>
          </div>
        </div>
      </section>
      <Band id="cau-chuyen" tone="tinted" title={about.storyTitle} lead={about.storyLead}>
        <div className={styles.story}>
          {splitParagraphs(about.story).map((text, index) => <p key={index}><RichText>{text}</RichText></p>)}
          {about.quote && <p className={styles.quote}>{about.quote}</p>}
        </div>
      </Band>
      {about.values.length > 0 && (
        <Band id="gia-tri" title={about.valuesTitle}>
          <ul className={styles.fourColumns}>
            {about.values.map(({ icon, title }, index) => <IconCard key={index} icon={icon} title={title} />)}
          </ul>
        </Band>
      )}
      <ExtraBlocks blocks={about.blocks} tone="tinted" />
      <TrialCta content={general} />
    </>
  );
}
