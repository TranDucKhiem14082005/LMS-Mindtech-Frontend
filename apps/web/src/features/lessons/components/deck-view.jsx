import { Download, Printer } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { ButtonAnchor } from '../../../components/button.jsx';
import { t } from '../../../i18n/i18n.js';
import { deckPdfUrl } from '../api/lessons-api.js';
import styles from './deck-view.module.css';
import { SlideViewer } from './slide-viewer.jsx';

export function DeckView({ deck, hasHeading = false }) {
  const { id, name, section, count, canPrint, errorMessage } = deck;
  return (
    <div className={styles.deck}>
      {hasHeading && <h3 className={styles.name}>{name}</h3>}
      {count > 0 && <SlideViewer key={id} deckId={id} name={name} count={count} unit={section === 'practice' ? t('Trang') : 'Slide'} />}
      {count === 0 && (errorMessage ? <Alert tone="error">{t('Chưa chuyển được tệp này. {errorMessage}', { errorMessage })}</Alert> : <Alert>{t('Tệp đang được chuyển đổi, sẽ tự hiện khi xong.')}</Alert>)}
      {canPrint && (
        <div className={styles.actions}>
          <ButtonAnchor icon={Printer} href={deckPdfUrl(id)} target="_blank" rel="noopener" aria-label={t('Mở để in: {name}', { name })}>
            {t('Mở để in')}
          </ButtonAnchor>
          <ButtonAnchor icon={Download} href={deckPdfUrl(id, true)} aria-label={t('Tải về: {name}', { name })}>
            {t('Tải về')}
          </ButtonAnchor>
        </div>
      )}
    </div>
  );
}
