import { Wrench } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { MarkdownView } from '../../../components/markdown-view.jsx';
import { cx } from '../../../utils/class-names.js';
import { AssetView } from './asset-view.jsx';
import { SlideViewer } from './slide-viewer.jsx';
import styles from './lesson-body.module.css';

export function LessonBody({ lesson, plain = false }) {
  const media = lesson.assets.filter(({ type }) => type !== 'document');
  const documents = lesson.assets.filter(({ type }) => type === 'document');
  const isEmpty = !lesson.content && !lesson.practiceGuide && lesson.assets.length === 0 && !lesson.slides;

  return (
    <article className={cx(styles.body, plain && styles.plain)}>
      {isEmpty && <p className={styles.empty}>Bài học chưa có nội dung.</p>}
      {lesson.slides?.status === 'ready' && <SlideViewer lessonId={lesson.id} count={lesson.slides.count} />}
      {lesson.slides?.status === 'processing' && <Alert>Slide đang được chuyển đổi, sẽ tự hiện khi xong.</Alert>}
      {lesson.slides?.status === 'failed' && <Alert tone="error">Chưa chuyển được slide. {lesson.slides.errorMessage}</Alert>}
      {lesson.content && <MarkdownView>{lesson.content}</MarkdownView>}
      {media.map((asset) => (
        <AssetView key={asset.id} asset={asset} />
      ))}
      {documents.length > 0 && (
        <section className={styles.documents}>
          <h2 className={styles.heading}>Tài liệu</h2>
          {documents.map((asset) => (
            <AssetView key={asset.id} asset={asset} />
          ))}
        </section>
      )}
      {lesson.practiceGuide && (
        <section className={styles.practice}>
          <h2 className={styles.heading}>
            <span className={styles.circle}>
              <Wrench size={24} aria-hidden="true" />
            </span>
            Thực hành
          </h2>
          <MarkdownView>{lesson.practiceGuide}</MarkdownView>
        </section>
      )}
    </article>
  );
}
