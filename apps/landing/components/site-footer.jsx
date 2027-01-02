import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, MessagesSquare, Music2, Phone, Youtube } from 'lucide-react';
import { phoneHref } from '../lib/content.js';
import { iconOf } from '../lib/icons.js';
import { t } from '../lib/language.js';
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

function SocialLink({ id, name, link }) {
  const Icon = SOCIAL_ICONS[id];
  return (
    <li>
      <SiteLink link={link} className={styles.socialLink} aria-label={name} title={name}>
        <Icon size={20} aria-hidden="true" />
      </SiteLink>
    </li>
  );
}

const Title = ({ children }) => children && <h2 className={styles.footerTitle}>{children}</h2>;

export function SiteFooter({ general, layout }) {
  const { siteName, logo, slogan, phone, email, address, branches, hours } = general;
  const { contactTitle, addressTitle, socialTitle, copyright } = layout;
  const { social, others } = splitSocial(general);
  const hasContact = Boolean(phone || email || hours.length || others.length);
  const hasAddress = Boolean(address || branches.length);
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <span className={styles.footerLogo}>
            <Picture name={logo} alt={siteName} />
          </span>
          {slogan && <p className={styles.preLine}>{slogan}</p>}
          {social.length > 0 && (
            <nav aria-label={t('Mạng xã hội')} className={styles.social}>
              <Title>{socialTitle}</Title>
              <ul className={styles.socialList}>
                {social.map((item, index) => <SocialLink key={index} {...item} />)}
              </ul>
            </nav>
          )}
        </div>
        {hasContact && (
          <div>
            <Title>{contactTitle}</Title>
            <ul className={styles.footerList}>
              {phone && <li><Phone size={18} aria-hidden="true" /><a href={phoneHref(phone)}>{phone}</a></li>}
              {email && <li><Mail size={18} aria-hidden="true" /><a href={`mailto:${email}`}>{email}</a></li>}
              {hours.length > 0 && <li><Clock size={18} aria-hidden="true" /><span className={styles.footerLines}>{hours.map((line, index) => <span key={index}>{line}</span>)}</span></li>}
              {others.map((extra, index) => <Extra key={index} {...extra} />)}
            </ul>
          </div>
        )}
        {hasAddress && (
          <div>
            <Title>{addressTitle}</Title>
            <ul className={styles.footerList}>
              {address && <li><MapPin size={18} aria-hidden="true" /><span>{address}</span></li>}
              {branches.map((branch, index) => <li key={index}><MapPin size={18} aria-hidden="true" /><span>{branch.name}: {branch.address}</span></li>)}
            </ul>
          </div>
        )}
      </div>
      {copyright && <p className={styles.copyright}>{copyright}</p>}
    </footer>
  );
}
