import { Wrench } from 'lucide-react';
import { MarkdownView } from '../../../components/markdown-view.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { AssetView } from './asset-view.jsx';
import { DeckView } from './deck-view.jsx';
import styles from './lesson-body.module.css';

export function LessonBody({ lesson, plain = false }) {
  const media = lesson.assets.filter(({ type }) => type !== 'document');
  const documents = lesson.assets.filter(({ type }) => type === 'document');
  const lectures = lesson.slideDecks.filter(({ section }) => section === 'content');
  const guides = lesson.slideDecks.filter(({ section }) => section === 'practice');
  const isEmpty = !lesson.content && !lesson.practiceGuide && lesson.assets.length === 0 && lesson.slideDecks.length === 0;

  return (
    <article className={cx(styles.body, plain && styles.plain)}>
      {isEmpty && <p className={styles.empty}>{t('Bài học chưa có nội dung.')}</p>}
      {lectures.map((deck) => (
        <DeckView key={deck.id} deck={deck} hasHeading={lectures.length > 1} />
      ))}
      {lesson.content && <MarkdownView>{lesson.content}</MarkdownView>}
      {media.map((asset) => (
        <AssetView key={asset.id} asset={asset} />
      ))}
      {documents.length > 0 && (
        <section className={styles.documents}>
          <h2 className={styles.heading}>{t('Tài liệu')}</h2>
          {documents.map((asset) => (
            <AssetView key={asset.id} asset={asset} />
          ))}
        </section>
      )}
      {(lesson.practiceGuide || guides.length > 0) && (
        <section className={styles.practice}>
          <h2 className={styles.heading}>
            <span className={styles.circle}>
              <Wrench size={24} aria-hidden="true" />
            </span>
            {t('Thực hành')}
          </h2>
          {lesson.practiceGuide && <MarkdownView>{lesson.practiceGuide}</MarkdownView>}
          {guides.map((deck) => (
            <DeckView key={deck.id} deck={deck} hasHeading />
          ))}
        </section>
      )}
    </article>
  );
}
