import { ExternalLink, FileText } from 'lucide-react';
import { t } from '../../../i18n/i18n.js';
import { formatSize } from '../../../utils/format.js';
import { isHttpsUrl, toEmbedUrl } from '../../../utils/video-embed.js';
import { assetUrl } from '../api/lessons-api.js';
import styles from './asset-view.module.css';

function VideoLink({ asset }) {
  const embedUrl = toEmbedUrl(asset.externalUrl);
  if (embedUrl) {
    return (
      <figure>
        <iframe
          className={styles.video}
          src={embedUrl}
          title={asset.name}
          loading="lazy"
          allow="fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        />
        <figcaption className={styles.caption}>{asset.name}</figcaption>
      </figure>
    );
  }
  if (!isHttpsUrl(asset.externalUrl)) return null;
  return (
    <a className={styles.file} href={asset.externalUrl} target="_blank" rel="noopener noreferrer">
      <ExternalLink size={24} aria-hidden="true" />
      <span>
        <span className={styles.name}>{asset.name}</span>
        <span className={styles.detail}>{t('Mở video ở trang khác')}</span>
      </span>
    </a>
  );
}

export function AssetView({ asset }) {
  const url = assetUrl(asset.id);
  if (asset.type === 'video_link') return <VideoLink asset={asset} />;
  if (asset.type === 'image') {
    return (
      <figure>
        <img className={styles.image} src={url} alt={asset.name} loading="lazy" />
        <figcaption className={styles.caption}>{asset.name}</figcaption>
      </figure>
    );
  }
  if (asset.type === 'video') {
    return (
      <figure>
        <video className={styles.video} src={url} controls preload="metadata" playsInline aria-label={asset.name} />
        <figcaption className={styles.caption}>{asset.name}</figcaption>
      </figure>
    );
  }
  return (
    <a className={styles.file} href={url} target="_blank" rel="noopener">
      <FileText size={24} aria-hidden="true" />
      <span>
        <span className={styles.name}>{asset.name}</span>
        <span className={styles.detail}>{asset.mime === 'application/pdf' ? t('Mở tài liệu') : t('Tải tài liệu')} {formatSize(asset.size)}</span>
      </span>
    </a>
  );
}
