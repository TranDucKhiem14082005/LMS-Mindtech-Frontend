import { useId, useState } from 'react';
import { CircleCheck, RefreshCw } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { FieldError } from '../../../components/fields.jsx';
import { t } from '../../../i18n/i18n.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import { TYPE_DETAILS } from '../question-types.js';
import styles from './question-type-picker.module.css';

export function QuestionTypePicker({ value, onChange, error, startClosed }) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(!startClosed);
  const { icon: CurrentIcon, hint } = TYPE_DETAILS[value];

  if (!isOpen) {
    return (
      <div className={styles.current} role="group" aria-label={t('Dạng câu hỏi')}>
        <CurrentIcon size={24} aria-hidden="true" />
        <div className={styles.text}>
          <strong>{QUESTION_TYPES[value]}</strong>
          <span className={styles.hint}>{hint}</span>
        </div>
        <Button variant="ghost" icon={RefreshCw} onClick={() => setIsOpen(true)}>
          {t('Đổi dạng')}
        </Button>
      </div>
    );
  }
  return (
    <fieldset className={styles.picker} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={styles.legend}>{t('Dạng câu hỏi')}</legend>
      <div className={styles.grid}>
        {Object.entries(QUESTION_TYPES).map(([type, label]) => {
          const { icon: Icon, hint: typeHint } = TYPE_DETAILS[type];
          return (
            <label key={type} className={styles.card}>
              <input
                type="radio"
                className={styles.input}
                name={id}
                checked={value === type}
                autoFocus={startClosed && value === type}
                onChange={() => onChange(type)}
                aria-labelledby={`${id}-${type}`}
                aria-describedby={`${id}-${type}-hint`}
              />
              <Icon size={22} aria-hidden="true" />
              <span className={styles.text}>
                <span id={`${id}-${type}`} className={styles.name}>
                  {label}
                </span>
                <span id={`${id}-${type}-hint`} className={styles.cardHint}>
                  {typeHint}
                </span>
              </span>
              <CircleCheck className={styles.check} size={18} aria-hidden="true" />
            </label>
          );
        })}
      </div>
      <p className={styles.currentHint} aria-hidden="true">
        {QUESTION_TYPES[value]}: {hint.toLowerCase()}.
      </p>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
