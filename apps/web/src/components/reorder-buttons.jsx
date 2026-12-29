import { ArrowDown, ArrowUp } from 'lucide-react';
import { IconButton } from './button.jsx';
import formStyles from './form.module.css';

export function ReorderButtons({ id, name, index, count, onMove }) {
  return (
    <div className={formStyles.inline}>
      <IconButton icon={ArrowUp} label={`Chuyển "${name}" lên`} disabled={index === 0} data-reorder-id={id} data-reorder-dir="up" onClick={() => onMove(index, -1)} />
      <IconButton icon={ArrowDown} label={`Chuyển "${name}" xuống`} disabled={index === count - 1} data-reorder-id={id} data-reorder-dir="down" onClick={() => onMove(index, 1)} />
    </div>
  );
}
