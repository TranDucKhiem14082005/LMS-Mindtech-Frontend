import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../../../components/toast.jsx';
import { saveDraft } from '../api/submissions-api.js';

const SAVE_DELAY_MS = 1000;

// Tự lưu câu trả lời đang gõ: sau khi ngừng gõ, khi rời trang và khi chuyển sang ứng dụng khác.
export function useDraftSaver(lessonId) {
  const toast = useToast();
  const [status, setStatus] = useState('idle');
  const changed = useRef(new Map());
  const timer = useRef();
  const saving = useRef(Promise.resolve());

  const flush = useCallback(
    (options) => {
      clearTimeout(timer.current);
      if (!changed.current.size) return saving.current;
      const sent = changed.current;
      changed.current = new Map();
      setStatus('saving');
      saving.current = saving.current
        .then(() => saveDraft(lessonId, [...sent].map(([itemId, text]) => ({ itemId, text })), options))
        .then(
          () => setStatus('saved'),
          (error) => {
            // Giữ lại để lần gõ hoặc lần nộp sau gửi tiếp, trừ câu học sinh vừa sửa thêm.
            changed.current = new Map([...sent, ...changed.current]);
            setStatus('failed');
            if (error.status !== 0) toast.error(error.message);
          },
        );
      return saving.current;
    },
    [lessonId, toast],
  );

  useEffect(() => {
    const saveWhenHidden = () => document.visibilityState === 'hidden' && flush({ keepalive: true });
    document.addEventListener('visibilitychange', saveWhenHidden);
    return () => {
      document.removeEventListener('visibilitychange', saveWhenHidden);
      flush();
    };
  }, [flush]);

  const change = (itemId, text) => {
    changed.current.set(itemId, text);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };
  // Trước khi nộp: bỏ lần lưu đang chờ và đợi lần đang gửi xong, để nó không tạo ra bài nháp mới sau khi nộp.
  const settle = () => {
    clearTimeout(timer.current);
    changed.current = new Map();
    return saving.current;
  };
  return { status, change, settle };
}
