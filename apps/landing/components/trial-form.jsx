'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import styles from './trial-form.module.css';

const FIELDS = [
  { name: 'parentName', label: 'Họ tên phụ huynh', required: true, autoComplete: 'name', maxLength: 100 },
  { name: 'phone', label: 'Số điện thoại/Zalo', required: true, type: 'tel', autoComplete: 'tel', maxLength: 20 },
  { name: 'studentName', label: 'Họ tên học sinh', required: true, autoComplete: 'off', maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 254 },
];

export function validate(values) {
  const errors = {};
  for (const { name, label, required } of FIELDS) {
    if (required && !values[name].trim()) errors[name] = `Nhập ${label.charAt(0).toLowerCase()}${label.slice(1)}.`;
  }
  return errors;
}

export function TrialForm({ course, phone }) {
  const [state, setState] = useState({ status: 'idle', errors: {}, message: '' });
  const formRef = useRef(null);
  const doneRef = useRef(null);
  const { status, errors, message } = state;
  const failed = `Chưa gửi được đăng ký. Vui lòng thử lại hoặc gọi ${phone}.`;

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus();
    if (status === 'idle') formRef.current?.querySelector('[aria-invalid]')?.focus();
  }, [status, errors]);

  async function submit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const invalid = validate(values);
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
      const fieldErrors = Object.fromEntries((error.details ?? []).filter(({ field }) => FIELDS.some(({ name }) => name === field)).map((item) => [item.field, item.message]));
      setState({ status: 'idle', errors: fieldErrors, message: Object.keys(fieldErrors).length > 0 ? '' : response.status < 500 ? error.message : failed });
    } catch {
      setState({ status: 'idle', errors: {}, message: failed });
    }
  }

  if (status === 'done') {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className={styles.done}>
        <CircleCheck size={48} aria-hidden="true" />
        <p className={styles.doneTitle}>Đã nhận đăng ký học thử</p>
        <p>Cảm ơn phụ huynh. Đội ngũ MindTech sẽ liên hệ lại trong thời gian sớm nhất.</p>
        <button type="button" className={styles.again} onClick={() => setState({ status: 'idle', errors: {}, message: '' })}>Gửi đăng ký khác</button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className={styles.form}>
      {course && <p className={styles.course}>Khóa quan tâm: <strong>{course.name}</strong></p>}
      <div className={styles.grid}>
        {FIELDS.map(({ name, label, required, ...input }) => (
          <div key={name} className={styles.field}>
            <label htmlFor={`trial-${name}`}>{label}{required && <span className={styles.required}> (bắt buộc)</span>}</label>
            <input id={`trial-${name}`} name={name} aria-required={required} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `trial-${name}-error` : undefined} {...input} />
            {errors[name] && <p id={`trial-${name}-error`} className={styles.error}>{errors[name]}</p>}
          </div>
        ))}
      </div>
      <div className={styles.field}>
        <label htmlFor="trial-message">Lời nhắn</label>
        <textarea id="trial-message" name="message" rows={4} maxLength={2000} autoComplete="off" placeholder="Sở thích hoặc lớp học mong muốn học thử của học sinh" />
      </div>
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="trial-website">Không điền ô này</label>
        <input id="trial-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p role="alert" className={message ? styles.error : 'sr-only'}>{message}</p>
      <button type="submit" className={styles.submit} aria-disabled={status === 'sending'}>{status === 'sending' ? 'Đang gửi...' : 'Gửi đăng ký học thử'}</button>
    </form>
  );
}
