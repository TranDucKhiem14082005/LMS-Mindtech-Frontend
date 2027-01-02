import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Minimize } from 'lucide-react';
import { Button, IconButton } from '../../../components/button.jsx';
import { cx } from '../../../utils/class-names.js';
import { slideUrl } from '../api/lessons-api.js';
import styles from './slide-viewer.module.css';

const MOVES = { ArrowLeft: -1, PageUp: -1, ArrowRight: 1, PageDown: 1 };

export function SlideViewer({ lessonId, count }) {
  const ref = useRef(null);
  const [number, setNumber] = useState(1);
  const [failedNumber, setFailedNumber] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen = Boolean(document.fullscreenEnabled);

  useEffect(() => {
    const update = () => setIsFullscreen(document.fullscreenElement === ref.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  // Tải trước slide kế tiếp để bấm sang là thấy ngay.
  useEffect(() => {
    if (number < count) new Image().src = slideUrl(lessonId, number + 1);
  }, [lessonId, number, count]);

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
    <section ref={ref} className={styles.viewer} aria-label="Slide bài giảng" onKeyDown={handleKeyDown}>
      <div className={styles.stage}>
        {failedNumber === number ? (
          <div className={styles.failed} role="alert">
            <p>Không tải được slide này.</p>
            <Button onClick={() => setFailedNumber(null)}>Tải lại</Button>
          </div>
        ) : (
          <img key={number} className={styles.image} src={slideUrl(lessonId, number)} alt={`Slide ${number} trên ${count}`} onError={() => setFailedNumber(number)} />
        )}
      </div>
      <div className={styles.controls}>
        <Button icon={ChevronLeft} aria-disabled={number === 1} className={styles.step} onClick={() => go(number - 1)}>
          Trước
        </Button>
        <p className={styles.count} aria-live="polite">
          Slide {number}/{count}
        </p>
        <Button icon={ChevronRight} aria-disabled={number === count} className={cx(styles.step, styles.next)} onClick={() => go(number + 1)}>
          Tiếp
        </Button>
        {canFullscreen && <IconButton icon={isFullscreen ? Minimize : Maximize} label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'} onClick={toggleFullscreen} />}
      </div>
    </section>
  );
}
