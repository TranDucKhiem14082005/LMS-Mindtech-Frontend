import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, MessagesSquare, Music2, Phone, Youtube } from 'lucide-react';
import { phoneHref } from '../lib/content.js';
import { iconOf } from '../lib/icons.js';
import { splitSocial } from '../lib/social.js';
import { Picture } from './picture.jsx';
import { SiteLink } from './site-link.jsx';
import styles from './site.module.css';

const SOCIAL_ICONS = { facebook: Facebook, messenger: MessagesSquare, zalo: MessageCircle, youtube: Youtube, tiktok: Music2, instagram: Instagram };

function Extra({ icon, title, text, link }) {
  const Icon = iconOf(icon);
  return (
    <li>
      <Icon size={18} aria-hidden="true" />
      <SiteLink link={link} className={styles.preLine}>{text ? `${title}: ${text}` : title}</SiteLink>
    </li>
  );
}

function SocialLink({ id, name, detail, link }) {
  const Icon = SOCIAL_ICONS[id];
  return (
    <li>
      <SiteLink link={link} className={styles.socialLink}>
        <span className={styles.socialIcon}><Icon size={18} aria-hidden="true" /></span>
        <span>
          <strong>{name}</strong>
          {detail && <small>{detail}</small>}
        </span>
      </SiteLink>
    </li>
  );
}

const Title = ({ children }) => children && <h2 className={styles.footerTitle}>{children}</h2>;

export function SiteFooter({ general, layout }) {
  const { siteName, logo, slogan, phone, email, address, branches, hours } = general;
  const { footerTitle, footerLinks, contactTitle, socialTitle, copyright } = layout;
  const { social, others } = splitSocial(general);
  const hasContact = Boolean(phone || email || address || branches.length || hours.length || others.length);
  const columns = ['minmax(0, 1fr)', footerLinks.length > 0 && 'fit-content(260px)', hasContact && 'minmax(0, 2.3fr)', social.length > 0 && 'fit-content(260px)'];
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner} style={{ '--footer-columns': columns.filter(Boolean).join(' ') }}>
        <div>
          <span className={styles.footerLogo}>
            <Picture name={logo} alt={siteName} />
          </span>
          {slogan && <p>{slogan}</p>}
        </div>
        {footerLinks.length > 0 && (
          <nav aria-label="Liên kết cuối trang">
            <Title>{footerTitle}</Title>
            <ul className={styles.footerList}>
              {footerLinks.map(({ label, link }, index) => <li key={index}><SiteLink link={link}>{label}</SiteLink></li>)}
            </ul>
          </nav>
        )}
        {hasContact && (
          <div>
            <Title>{contactTitle}</Title>
            <ul className={styles.footerList}>
              {phone && <li><Phone size={18} aria-hidden="true" /><a href={phoneHref(phone)}>{phone}</a></li>}
              {email && <li><Mail size={18} aria-hidden="true" /><a href={`mailto:${email}`}>{email}</a></li>}
              {address && <li><MapPin size={18} aria-hidden="true" /><span>{address}</span></li>}
              {branches.map((branch, index) => <li key={index}><MapPin size={18} aria-hidden="true" /><span>{branch.name}: {branch.address}</span></li>)}
              {hours.length > 0 && <li><Clock size={18} aria-hidden="true" /><span className={styles.footerHours}>{hours.map((line, index) => <span key={index}>{line}</span>)}</span></li>}
              {others.map((extra, index) => <Extra key={index} {...extra} />)}
            </ul>
          </div>
        )}
        {social.length > 0 && (
          <nav aria-label="Mạng xã hội">
            <Title>{socialTitle}</Title>
            <ul className={styles.socialList}>
              {social.map((item, index) => <SocialLink key={index} {...item} />)}
            </ul>
          </nav>
        )}
        {copyright && <p className={styles.copyright}>{copyright}</p>}
      </div>
    </footer>
  );
}
