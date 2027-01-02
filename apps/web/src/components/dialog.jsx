import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import { Alert } from './alert.jsx';
import { Button, IconButton } from './button.jsx';
import styles from './dialog.module.css';

export function Dialog({ title, onClose, busy = false, wide = false, role, describedBy, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const [opener] = useState(() => document.activeElement);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[data-autofocus], input, select, textarea')?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus();
    };
  }, [opener]);

  return (
    <dialog
      ref={ref}
      role={role}
      className={cx(styles.dialog, wide && styles.wide)}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      onClose={() => {
        if (!ref.current || ref.current.open) return;
        if (busy) ref.current.showModal();
        else onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <IconButton icon={X} label={t('Đóng')} onClick={onClose} disabled={busy} />
      </div>
      {children}
    </dialog>
  );
}

export function DialogActions({ children }) {
  return <div className={styles.actions}>{children}</div>;
}

export function ConfirmDialog({ title, children, confirmLabel, cancelLabel = t('Hủy'), danger = false, busy = false, error, onConfirm, onClose }) {
  const bodyId = useId();
  return (
    <Dialog title={title} onClose={onClose} busy={busy} role="alertdialog" describedBy={bodyId}>
      <div id={bodyId} className={styles.body}>
        {children}
      </div>
      <Alert tone="error">{error?.message}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={busy} data-autofocus>
          {cancelLabel}
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
