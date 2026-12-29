import styles from './question-image.module.css';

export function QuestionImage({ src, number }) {
  return <img className={styles.image} src={src} alt={number ? `Hình minh họa câu ${number}` : 'Hình minh họa câu hỏi'} />;
}
