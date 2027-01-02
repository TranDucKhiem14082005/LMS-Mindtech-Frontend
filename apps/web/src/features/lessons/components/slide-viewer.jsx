import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Minimize, ZoomIn, ZoomOut } from 'lucide-react';
import { Button, IconButton } from '../../../components/button.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { slideUrl } from '../api/lessons-api.js';
import styles from './slide-viewer.module.css';

const WIDESCREEN = 16 / 9;
const MOVES = { ArrowLeft: -1, PageUp: -1, ArrowRight: 1, PageDown: 1 };

export function SlideViewer({ deckId, name, count, unit = t('Slide') }) {
  const ref = useRef(null);
  const stageRef = useRef(null);
  const [number, setNumber] = useState(1);
  const [failedNumber, setFailedNumber] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [ratio, setRatio] = useState(WIDESCREEN);
  const canFullscreen = Boolean(document.fullscreenEnabled);

  useEffect(() => {
    const update = () => setIsFullscreen(document.fullscreenElement === ref.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  // Khung theo khổ trang: PDF và ảnh dọc không bị ép nhỏ vào khung ngang.
  const fitStage = ({ currentTarget: { naturalWidth, naturalHeight } }) => {
    if (naturalWidth && naturalHeight) setRatio(naturalWidth / naturalHeight);
    Object.assign(stageRef.current, { scrollTop: 0, scrollLeft: 0 });
    // Tải trước trang kế tiếp để bấm sang là thấy ngay. Trang đầu chỉ tải khi cuộn tới nên bài nhiều tệp không tải dồn.
    if (number < count) new Image().src = slideUrl(deckId, number + 1);
  };

  const go = (target) => {
    setFailedNumber(null);
    setNumber(Math.min(count, Math.max(1, target)));
  };
  const handleKeyDown = (event) => {
    if (!MOVES[event.key] || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    go(number + MOVES[event.key]);
  };
  const toggleFullscreen = () => (isFullscreen ? document.exitFullscreen() : ref.current.requestFullscreen()).catch(() => {});

  return (
    <section ref={ref} className={styles.viewer} aria-label={name} onKeyDown={handleKeyDown}>
      <div
        ref={stageRef}
        className={cx(styles.stage, isZoomed && styles.zoomed, ratio < 1 && styles.tall)}
        style={{ '--slide-ratio': ratio }}
        tabIndex={isZoomed ? 0 : undefined}
        role={isZoomed ? 'group' : undefined}
        aria-label={isZoomed ? t('{unit} đang phóng to, cuộn để xem', { unit }) : undefined}
      >
        {failedNumber === number ? (
          <div className={styles.failed} role="alert">
            <p>{t('Không tải được trang này.')}</p>
            <Button onClick={() => setFailedNumber(null)}>{t('Tải lại')}</Button>
          </div>
        ) : (
          <img key={number} className={styles.image} src={slideUrl(deckId, number)} loading="lazy" alt={t('{unit} {number} trên {count}', { unit, number, count })} onLoad={fitStage} onError={() => setFailedNumber(number)} />
        )}
      </div>
      <div className={styles.controls}>
        <Button icon={ChevronLeft} aria-disabled={number === 1} className={styles.step} onClick={() => go(number - 1)}>
          {t('Trước')}
        </Button>
        <p className={styles.count} aria-live="polite">
          {unit} {number}/{count}
        </p>
        <Button icon={ChevronRight} aria-disabled={number === count} className={cx(styles.step, styles.next)} onClick={() => go(number + 1)}>
          {t('Tiếp')}
        </Button>
        <div className={styles.tools}>
          <IconButton icon={isZoomed ? ZoomOut : ZoomIn} label={isZoomed ? t('Thu nhỏ') : t('Phóng to')} onClick={() => setIsZoomed(!isZoomed)} />
          {canFullscreen && <IconButton icon={isFullscreen ? Minimize : Maximize} label={isFullscreen ? t('Thoát toàn màn hình') : t('Toàn màn hình')} onClick={toggleFullscreen} />}
        </div>
      </div>
    </section>
  );
}
