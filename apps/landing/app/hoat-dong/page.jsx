import { CalendarDays } from 'lucide-react';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import { Notice } from '../../components/notice.jsx';
import { PageSections } from '../../components/page-sections.jsx';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { Band, PageHero, TrialCta } from '../../components/sections.jsx';
import { pageMetadata } from '../../lib/page-metadata.js';
import { getSite } from '../../lib/public-api.js';

export async function generateMetadata() {
  const { activities, general } = await getSite();
  return pageMetadata(activities, general);
}

export default async function ActivitiesPage() {
  const { activities } = await getSite();
  const { events } = activities;
  const views = {
    events: ({ tone }) => (
      <Band id="su-kien" tone={tone} title={activities.eventsTitle} lead={activities.eventsLead}>
        {events.length === 0 ? (
          <Notice title={activities.emptyTitle}>{activities.emptyText}</Notice>
        ) : (
          <ul className={styles.twoColumns}>
            {events.map(({ date, title, image, text }, index) => (
              <li key={index} className={styles.program}>
                <Picture name={image} className={styles.programImage} />
                <div className={styles.programBody}>
                  <p className={styles.date}><CalendarDays size={18} aria-hidden="true" />{date}</p>
                  <h3 className={styles.cardTitle}>{title}</h3>
                  {text && <p>{text}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Band>
    ),
    blocks: activities.blocks.length > 0 && (({ tone }) => <ExtraBlocks blocks={activities.blocks} tone={tone} />),
    cta: () => <TrialCta content={activities} />,
  };
  return (
    <>
      <PageHero title={activities.title} lead={activities.lead} image={activities.image && <Picture name={activities.image} eager />} buttons={activities.buttons} />
      <PageSections sections={activities.sections} views={views} />
    </>
  );
}
