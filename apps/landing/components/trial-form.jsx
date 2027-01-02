'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { failedMessage, trialFields, validate } from '../lib/trial-fields.js';
import { useText } from './language.jsx';
import styles from './trial-form.module.css';

export function TrialForm({ course, phone, labels }) {
  const t = useText();
  const [state, setState] = useState({ status: 'idle', errors: {}, message: '' });
  const formRef = useRef(null);
  const doneRef = useRef(null);
  const { status, errors, message } = state;
  const fields = trialFields(labels);
  const failed = failedMessage(phone, t);

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus();
    if (status === 'idle') formRef.current?.querySelector('[aria-invalid]')?.focus();
  }, [status, errors]);

  async function submit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const invalid = validate(values, fields, t);
    if (Object.keys(invalid).length > 0) return setState({ status: 'idle', errors: invalid, message: '' });
    setState({ status: 'sending', errors: {}, message: '' });
    try {
      const response = await fetch('/api/v1/public/consultation-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, courseId: course?.id }),
      });
      if (response.ok) return setState({ status: 'done', errors: {}, message: '' });
      const { error } = await response.json();
      const fieldErrors = Object.fromEntries((error.details ?? []).filter(({ field }) => fields.some(({ name }) => name === field)).map((item) => [item.field, item.message]));
      setState({ status: 'idle', errors: fieldErrors, message: Object.keys(fieldErrors).length > 0 ? '' : response.status < 500 ? error.message : failed });
    } catch {
      setState({ status: 'idle', errors: {}, message: failed });
    }
  }

  if (status === 'done') {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className={styles.done}>
        <CircleCheck size={48} aria-hidden="true" />
        <p className={styles.doneTitle}>{labels.doneTitle}</p>
        {labels.doneText && <p>{labels.doneText}</p>}
        <button type="button" className={styles.again} onClick={() => setState({ status: 'idle', errors: {}, message: '' })}>{labels.againLabel}</button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className={styles.form}>
      {course && <p className={styles.course}>{t('Khóa quan tâm: {course}', { course: course.name })}</p>}
      <div className={styles.grid}>
        {fields.map(({ name, label, required, ...input }) => (
          <div key={name} className={styles.field}>
            <label htmlFor={`trial-${name}`}>{label}{required && <span className={styles.required}> {t('(bắt buộc)')}</span>}</label>
            <input id={`trial-${name}`} name={name} aria-required={required} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `trial-${name}-error` : undefined} {...input} />
            {errors[name] && <p id={`trial-${name}-error`} className={styles.error}>{errors[name]}</p>}
          </div>
        ))}
      </div>
      {labels.hasMessage && (
        <div className={styles.field}>
          <label htmlFor="trial-message">{labels.formMessage}</label>
          <textarea id="trial-message" name="message" rows={4} maxLength={2000} autoComplete="off" placeholder={labels.formPlaceholder || undefined} />
        </div>
      )}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="trial-website">{t('Không điền ô này')}</label>
        <input id="trial-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p role="alert" className={message ? styles.error : 'sr-only'}>{message}</p>
      <button type="submit" className={styles.submit} aria-disabled={status === 'sending'}>{status === 'sending' ? t('Đang gửi...') : labels.submitLabel}</button>
    </form>
  );
}
