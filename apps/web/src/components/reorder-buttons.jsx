import { ArrowDown, ArrowUp } from 'lucide-react';
import { IconButton } from './button.jsx';
import formStyles from './form.module.css';
import { t } from '../i18n/i18n.js';

export function ReorderButtons({ id, name, index, count, onMove }) {
  return (
    <div className={formStyles.inline}>
      <IconButton icon={ArrowUp} label={t('Chuyển "{name}" lên', { name })} disabled={index === 0} data-reorder-id={id} data-reorder-dir="up" onClick={() => onMove(index, -1)} />
      <IconButton icon={ArrowDown} label={t('Chuyển "{name}" xuống', { name })} disabled={index === count - 1} data-reorder-id={id} data-reorder-dir="down" onClick={() => onMove(index, 1)} />
    </div>
  );
}
