import { Fragment } from 'react';
import { t } from '../../../i18n/i18n.js';
import { splitBlanks } from '../../../utils/blanks.js';
import styles from './blank-prompt.module.css';

export function BlankPrompt({ prompt }) {
  return splitBlanks(prompt).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <span className={styles.blank}>
          <span className="sr-only">{t('ô trống')} </span>
          {index}
        </span>
      )}
      {part}
    </Fragment>
  ));
}
