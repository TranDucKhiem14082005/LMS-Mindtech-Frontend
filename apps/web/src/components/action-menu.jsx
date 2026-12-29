import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { EllipsisVertical } from 'lucide-react';
import { textZoom } from '../features/account/appearance.js';
import { cx } from '../utils/class-names.js';
import { IconButton } from './button.jsx';
import styles from './action-menu.module.css';

const GAP = 4;
const EDGE = 8;

// items: { label, icon, onSelect hoặc to, danger, disabled }; phần tử false/null được bỏ qua.
export function ActionMenu({ label, items }) {
  const navigate = useNavigate();
  const id = useId();
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [place, setPlace] = useState(null);
  const actions = items.filter(Boolean);

  const updatePlace = useCallback(() => {
    const trigger = triggerRef.current.getBoundingClientRect();
    const menu = menuRef.current.getBoundingClientRect();
    const below = trigger.bottom + GAP;
    const top = below + menu.height > window.innerHeight - EDGE ? Math.max(EDGE, trigger.top - GAP - menu.height) : below;
    const zoom = textZoom();
    setPlace({ top: top / zoom, left: Math.max(EDGE, trigger.right - menu.width) / zoom });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePlace();
    menuRef.current.querySelector('[role="menuitem"]:not(:disabled)')?.focus();
  }, [isOpen, updatePlace]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const close = () => setIsOpen(false);
    const closeOutside = ({ target }) => {
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) close();
    };
    const follow = () => {
      const { top, bottom } = triggerRef.current.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) close();
      else updatePlace();
    };
    document.addEventListener('pointerdown', closeOutside);
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', close);
    };
  }, [isOpen, updatePlace]);

  const closeToTrigger = () => {
    setIsOpen(false);
    triggerRef.current.focus({ preventScroll: true });
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeToTrigger();
      return;
    }
    if (event.key === 'Tab') {
      setIsOpen(false);
      return;
    }
    const entries = [...menuRef.current.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    const current = entries.indexOf(document.activeElement);
    const next = { ArrowDown: (current + 1) % entries.length, ArrowUp: (current - 1 + entries.length) % entries.length, Home: 0, End: entries.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    entries[next]?.focus();
  };

  const select = (action) => {
    closeToTrigger();
    if (action.to) navigate(action.to);
    else action.onSelect();
  };

  if (!actions.length) return null;
  return (
    <>
      <IconButton
        ref={triggerRef}
        icon={EllipsisVertical}
        label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? id : undefined}
        onClick={() => setIsOpen((open) => !open)}
      />
      {isOpen &&
        createPortal(
          <div ref={menuRef} id={id} role="menu" aria-label={label} className={styles.menu} style={place ?? { visibility: 'hidden' }} onKeyDown={onKeyDown}>
            {actions.map((action) => (
              <button key={action.label} type="button" role="menuitem" tabIndex={-1} disabled={action.disabled} className={cx(styles.item, action.danger && styles.danger)} onClick={() => select(action)}>
                {action.icon && <action.icon size={20} aria-hidden="true" />}
                {action.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
