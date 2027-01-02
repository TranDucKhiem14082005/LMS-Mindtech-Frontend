import { CheckboxField, FieldError } from '../../../components/fields.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { moveItem } from '../move-item.js';
import styles from './site-form.module.css';

export function SectionsField({ field: { label, labels, hints }, value, error, onChange }) {
  const items = value.map((item) => ({ ...item, id: item.key }));
  const nameOf = ({ key }) => labels[key];
  const moveTo = (from, to) => onChange((current) => moveItem(current, from, to));
  const show = (key, isVisible) => onChange((current) => current.map((item) => (item.key === key ? { ...item, isVisible } : item)));

  return (
    <div role="group" aria-label={label} className={styles.listField}>
      <SortableList items={items} nameOf={nameOf} onMove={moveTo} className={styles.items} rowClassName={styles.item}>
        {(item, index, handle) => (
          <div className={styles.itemHead}>
            {handle}
            <span className={styles.courseName}>
              <strong className={cx(styles.name, !item.isVisible && styles.hiddenName)}>{nameOf(item)}</strong>
              {hints[item.key] && <span className={styles.note}>{hints[item.key]}</span>}
            </span>
            <div className={styles.rowActions}>
              <CheckboxField label={t('Hiện')} aria-label={t('Hiện khối {item}', { item: nameOf(item) })} checked={item.isVisible} onChange={(event) => show(item.key, event.target.checked)} />
              <ReorderButtons id={item.key} name={nameOf(item)} index={index} count={items.length} onMove={(from, step) => moveTo(from, from + step)} />
            </div>
          </div>
        )}
      </SortableList>
      <FieldError>{error}</FieldError>
    </div>
  );
}
