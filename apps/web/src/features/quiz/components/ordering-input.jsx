import { useEffect, useRef, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import styles from './quiz-form.module.css';

const contentOf = ({ content }) => content;

export function OrderingInput({ question, value, onChange }) {
  const listRef = useRef(null);
  const [lastMove, setLastMove] = useState(null);
  const items = value ? value.map((id) => question.options.find((option) => option.id === id)) : question.options;

  useEffect(() => {
    if (!lastMove) return;
    const buttons = [...listRef.current.querySelectorAll('button[data-reorder-id]:enabled')].filter((button) => button.dataset.reorderId === lastMove.id);
    (buttons.find((button) => button.dataset.reorderDir === lastMove.dir) ?? buttons[0])?.focus();
  }, [lastMove]);

  const move = (from, to) => onChange(arrayMove(items, from, to).map(({ id }) => id));
  const step = (index, delta) => {
    move(index, index + delta);
    setLastMove({ id: items[index].id, dir: delta < 0 ? 'up' : 'down', text: t('Đã chuyển "{content}" tới vị trí {index}', { content: items[index].content, index: index + delta + 1 }) });
  };

  return (
    <>
      <SortableList items={items} nameOf={contentOf} onMove={move} listRef={listRef} className={styles.options} rowClassName={cx(styles.order, value && styles.matched)}>
        {({ id, content }, index, handle) => (
          <>
            {handle}
            <span className={styles.orderNumber}>{index + 1}</span>
            <span className={styles.orderText}>{content}</span>
            <ReorderButtons id={id} name={content} index={index} count={items.length} onMove={step} />
          </>
        )}
      </SortableList>
      <p className="sr-only" aria-live="polite">
        {lastMove?.text}
      </p>
    </>
  );
}
