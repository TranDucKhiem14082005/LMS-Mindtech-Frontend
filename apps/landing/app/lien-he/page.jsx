import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import { PageSections } from '../../components/page-sections.jsx';
import styles from '../../components/page.module.css';
import { PageHead } from '../../components/sections.jsx';
import { SiteLink } from '../../components/site-link.jsx';
import { TrialForm } from '../../components/trial-form.jsx';
import { phoneHref } from '../../lib/content.js';
import { iconOf } from '../../lib/icons.js';
import { pageMetadata } from '../../lib/page-metadata.js';
import { getCourse, getSite } from '../../lib/public-api.js';
import { visibleSections } from '../../lib/sections.js';

export async function generateMetadata() {
  const { contact, general } = await getSite();
  return pageMetadata(contact, general);
}

function Row({ icon: Icon, title, children }) {
  return <li><Icon size={24} aria-hidden="true" /><div><strong>{title}</strong>{children}</div></li>;
}

function ContactInfo({ contact, general }) {
  const { phone, email, hours, address, mapUrl, branches, extras } = general;
  if (!phone && !email && !address && !mapUrl && hours.length + branches.length + extras.length === 0) return null;
  return (
    <div className={styles.contactInfo}>
      <h2 className={styles.cardTitle}>{contact.infoTitle}</h2>
      <ul className={styles.contactList}>
        {phone && <Row icon={Phone} title={contact.phoneLabel}><a href={phoneHref(phone)}>{phone}</a></Row>}
        {email && <Row icon={Mail} title={contact.emailLabel}><a href={`mailto:${email}`}>{email}</a></Row>}
        {hours.length > 0 && <Row icon={Clock} title={contact.hoursLabel}>{hours.map((line, index) => <span key={index}>{line}</span>)}</Row>}
        {(address || mapUrl) && (
          <Row icon={MapPin} title={contact.addressLabel}>
            {address && <span>{address}</span>}
            {mapUrl && <SiteLink link={mapUrl}>{contact.mapLabel}</SiteLink>}
          </Row>
        )}
        {branches.map((branch, index) => (
          <Row key={index} icon={MapPin} title={branch.name}>
            <span>{branch.address}</span>
            {branch.phone && <a href={phoneHref(branch.phone)}>{branch.phone}</a>}
            {branch.mapUrl && <SiteLink link={branch.mapUrl} aria-label={`${contact.mapLabel}: ${branch.name}`}>{contact.mapLabel}</SiteLink>}
          </Row>
        ))}
        {extras.map(({ icon, title, text, link }, index) => (
          <Row key={index} icon={iconOf(icon)} title={text ? title : <SiteLink link={link}>{title}</SiteLink>}>
            {text && <SiteLink link={link} className={styles.preLine}>{text}</SiteLink>}
          </Row>
        ))}
      </ul>
    </div>
  );
}

export default async function ContactPage({ searchParams }) {
  const courseId = typeof searchParams.khoa === 'string' ? searchParams.khoa : null;
  const [{ contact, general }, result] = await Promise.all([getSite(), courseId ? getCourse(courseId) : null]);
  const course = result?.status === 'ok' ? { id: result.data.id, name: result.data.name } : null;
  const { blocks, sections, ...labels } = contact;
  const head = <PageHead title={contact.title} lead={contact.lead} />;
  const views = {
    contact: ({ tone, isFirst }) => (
      <section className={`${styles.band} ${tone ? styles[tone] : ''}`}>
        <div className={styles.inner}>
          {isFirst && head}
          <div className={styles.contact}>
            <ContactInfo contact={contact} general={general} />
            <div id="dang-ky-hoc-thu" className={styles.formCard}>
              <h2 className={styles.cardTitle}>{contact.formTitle}</h2>
              <TrialForm course={course} phone={general.phone} labels={labels} />
            </div>
          </div>
        </div>
      </section>
    ),
    blocks: blocks.length > 0 && (({ tone }) => <ExtraBlocks blocks={blocks} tone={tone} />),
  };
  const isContactFirst = visibleSections(sections, views)[0] === 'contact';
  return (
    <>
      {!isContactFirst && <section className={`${styles.band} ${styles.tinted}`}><div className={styles.inner}>{head}</div></section>}
      <PageSections sections={sections} views={views} startTone={isContactFirst ? 'tinted' : ''} />
    </>
  );
}
