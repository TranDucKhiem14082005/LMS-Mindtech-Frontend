import { useEffect, useState } from 'react';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import { textZoom } from '../features/account/appearance.js';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import styles from './sortable-list.module.css';

const INSTRUCTIONS = {
  draggable: t('Nhấn phím cách để nhấc lên, dùng phím mũi tên lên hoặc xuống để di chuyển, nhấn phím cách lần nữa để thả, nhấn Esc để hủy.'),
};

function SortableRow({ id, name, className, disabled, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
    attributes: { roleDescription: t('mục kéo thả được') },
  });
  // Tọa độ kéo tính theo màn hình, còn dòng nằm trong vùng đã phóng to cỡ chữ.
  const y = transform ? transform.y / textZoom() : 0;
  const handle = (
    <button ref={setActivatorNodeRef} type="button" className={styles.handle} title={t('Kéo để sắp xếp')} {...attributes} {...listeners} aria-label={t('Kéo để sắp xếp "{name}"', { name })}>
      <GripVertical size={20} aria-hidden="true" />
    </button>
  );
  return (
    <li ref={setNodeRef} className={cx(className, isDragging && styles.dragging)} style={{ transform: transform ? `translate3d(0, ${y}px, 0)` : undefined, transition }}>
      {children(handle)}
    </li>
  );
}

export function SortableList({ items, nameOf, onMove, listRef, className, rowClassName, disabled = false, children }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const [isDragging, setIsDragging] = useState(false);
  // Esc khi đang kéo chỉ hủy kéo, không đóng luôn hộp thoại chứa danh sách.
  useEffect(() => {
    if (!isDragging) return undefined;
    const keepDialog = (event) => event.key === 'Escape' && event.preventDefault();
    window.addEventListener('keydown', keepDialog, true);
    return () => window.removeEventListener('keydown', keepDialog, true);
  }, [isDragging]);
  const indexOf = (id) => items.findIndex((item) => item.id === id);
  const positionOf = (over) => (over ? indexOf(over.id) + 1 : null);
  const titleOf = ({ id }) => nameOf(items[indexOf(id)], indexOf(id));
  const announcements = {
    onDragStart: ({ active }) => t('Đã nhấc "{active}", vị trí {active2}.', { active: titleOf(active), active2: positionOf(active) }),
    onDragOver: ({ active, over }) => (over ? t('"{active}" đang ở vị trí {over}.', { active: titleOf(active), over: positionOf(over) }) : undefined),
    onDragEnd: ({ active, over }) => (over ? t('Đã thả "{active}" ở vị trí {over}.', { active: titleOf(active), over: positionOf(over) }) : undefined),
    onDragCancel: ({ active }) => t('Đã hủy, "{active}" về chỗ cũ.', { active: titleOf(active) }),
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{ announcements, screenReaderInstructions: INSTRUCTIONS }}
      onDragStart={() => setIsDragging(true)}
      onDragCancel={() => setIsDragging(false)}
      onDragEnd={({ active, over }) => {
        setIsDragging(false);
        if (over && active.id !== over.id) onMove(indexOf(active.id), indexOf(over.id));
      }}
    >
      <SortableContext items={items.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
        <ol ref={listRef} className={className}>
          {items.map((item, index) => (
            <SortableRow key={item.id} id={item.id} name={nameOf(item, index)} className={rowClassName} disabled={disabled}>
              {(handle) => children(item, index, handle)}
            </SortableRow>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
