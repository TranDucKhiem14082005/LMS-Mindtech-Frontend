import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import styles from './toast.module.css';

const ToastContext = createContext(null);
const DURATION = { success: 5000, info: 7000, error: 9000 };
const ICONS = { success: CircleCheck, info: Info, error: CircleAlert };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Set());

  useEffect(() => {
    const active = timers.current;
    return () => active.forEach(clearTimeout);
  }, []);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const push = useCallback(
    (tone, message) => {
      const id = (nextId.current += 1);
      setToasts((list) => [...list.slice(-2), { id, tone, message }]);
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        dismiss(id);
      }, DURATION[tone]);
      timers.current.add(timer);
    },
    [dismiss],
  );

  const value = useMemo(
    () => ({ success: (message) => push('success', message), info: (message) => push('info', message), error: (message) => push('error', message) }),
    [push],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className={styles.region} aria-live="polite" role="status">
          {toasts.map(({ id, tone, message }) => {
            const Icon = ICONS[tone];
            return (
              <div key={id} className={cx(styles.toast, styles[tone])}>
                <Icon size={22} aria-hidden="true" />
                <p>{message}</p>
                <button type="button" className={styles.close} aria-label={t('Đóng thông báo')} onClick={() => dismiss(id)}>
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
