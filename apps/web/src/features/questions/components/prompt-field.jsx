import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { RectangleEllipsis } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { TextareaField } from '../../../components/fields.jsx';
import { t } from '../../../i18n/i18n.js';
import { BLANK, countBlanks } from '../../../utils/blanks.js';
import { MAX_BLANKS } from '../question-rules.js';
import { BlankPrompt } from './blank-prompt.jsx';
import styles from './prompt-field.module.css';

export function PromptField({ value, hasBlanks, error, onChange }) {
  const ref = useRef(null);
  const count = countBlanks(value);

  const insertBlank = () => {
    const field = ref.current;
    const { selectionStart: start, selectionEnd: end } = field;
    const picked = value.slice(start, end);
    const answer = countBlanks(picked) > 0 ? '' : picked.trim();
    const before = value.slice(0, start) + picked.slice(0, picked.length - picked.trimStart().length);
    const after = (answer ? picked.slice(picked.trimEnd().length) : '') + value.slice(end);
    const next = before + (/\S$/.test(before) ? ' ' : '') + BLANK + (/^[\p{L}\p{N}_]/u.test(after) ? ' ' : '') + after;
    const caret = next.length - after.length;
    flushSync(() => onChange(next, caret, answer));
    field.focus();
    field.setSelectionRange(caret, caret);
  };

  return (
    <div className={styles.prompt}>
      <TextareaField
        ref={ref}
        label={t('Câu hỏi')}
        name="prompt"
        hint={hasBlanks ? t('Viết cả câu, bôi đen từ cần ẩn rồi bấm "Chèn ô trống". Từ đó thành đáp án của ô.') : undefined}
        rows={3}
        required
        error={error}
        value={value}
        onChange={(event) => onChange(event.target.value, event.target.selectionEnd)}
      />
      {hasBlanks && (
        <>
          <div className={styles.toolbar}>
            <Button icon={RectangleEllipsis} disabled={count >= MAX_BLANKS} onClick={insertBlank}>
              {t('Chèn ô trống')}
            </Button>
            <span className={styles.count} aria-live="polite">
              {t('{count}/{MAX_BLANKS} ô trống', { count, MAX_BLANKS })}
            </span>
          </div>
          {count > 0 && (
            <div className={styles.preview} role="group" aria-label={t('Xem trước câu hỏi')}>
              <span className={styles.count}>{t('Học sinh sẽ thấy')}</span>
              <p>
                <BlankPrompt prompt={value} />
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
