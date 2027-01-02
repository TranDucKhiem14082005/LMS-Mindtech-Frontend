import { Download, Printer } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { ButtonAnchor } from '../../../components/button.jsx';
import { deckPdfUrl } from '../api/lessons-api.js';
import styles from './deck-view.module.css';
import { SlideViewer } from './slide-viewer.jsx';

export function DeckView({ deck, hasHeading = false }) {
  const { id, name, section, count, canPrint, errorMessage } = deck;
  return (
    <div className={styles.deck}>
      {hasHeading && <h3 className={styles.name}>{name}</h3>}
      {count > 0 && <SlideViewer key={id} deckId={id} name={name} count={count} unit={section === 'practice' ? 'Trang' : 'Slide'} />}
      {count === 0 && (errorMessage ? <Alert tone="error">Chưa chuyển được tệp này. {errorMessage}</Alert> : <Alert>Tệp đang được chuyển đổi, sẽ tự hiện khi xong.</Alert>)}
      {canPrint && (
        <div className={styles.actions}>
          <ButtonAnchor icon={Printer} href={deckPdfUrl(id)} target="_blank" rel="noopener" aria-label={`Mở để in: ${name}`}>
            Mở để in
          </ButtonAnchor>
          <ButtonAnchor icon={Download} href={deckPdfUrl(id, true)} aria-label={`Tải về: ${name}`}>
            Tải về
          </ButtonAnchor>
        </div>
      )}
    </div>
  );
}
