import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '../utils/class-names.js';
import styles from './scroll-strip.module.css';

const CURRENT = '[aria-current="page"], [aria-pressed="true"]';

function center(track) {
  const current = track.querySelector(CURRENT);
  if (!current) return;
  track.scrollLeft = current.offsetLeft - (track.clientWidth - current.offsetWidth) / 2;
  track.scrollTop = current.offsetTop - (track.clientHeight - current.offsetHeight) / 2;
}

// Hàng menu, tab cuộn ngang: không hiện thanh cuộn, mục đang mở luôn nằm trong tầm nhìn, còn mục bị khuất thì có nút mũi tên.
export function ScrollStrip({ as: Tag = 'nav', current, className, trackClassName, children, ...rest }) {
  const ref = useRef(null);
  const [hidden, setHidden] = useState({ before: false, after: false });

  const measure = () => {
    if (!ref.current) return;
    const { scrollLeft, clientWidth, scrollWidth } = ref.current;
    const before = scrollLeft > 2;
    const after = scrollLeft + clientWidth < scrollWidth - 2;
    setHidden((last) => (last.before === before && last.after === after ? last : { before, after }));
  };

  useEffect(() => {
    const track = ref.current;
    const update = () => {
      center(track);
      measure();
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    // Theo dõi cả từng mục vì chữ đổi bề rộng khi font tải xong hoặc đổi cỡ chữ.
    const observer = new ResizeObserver(update);
    [track, ...track.children].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [current]);

  const slide = (direction) => ref.current.scrollBy({ left: direction * ref.current.clientWidth * 0.7 });

  return (
    <div className={cx(styles.strip, className)}>
      <Tag ref={ref} className={cx(styles.track, trackClassName)} onScroll={measure} {...rest}>
        {children}
      </Tag>
      {hidden.before && (
        <button type="button" tabIndex={-1} aria-hidden="true" className={cx(styles.arrow, styles.before)} onClick={() => slide(-1)}>
          <ChevronLeft size={22} />
        </button>
      )}
      {hidden.after && (
        <button type="button" tabIndex={-1} aria-hidden="true" className={cx(styles.arrow, styles.after)} onClick={() => slide(1)}>
          <ChevronRight size={22} />
        </button>
      )}
    </div>
  );
}
