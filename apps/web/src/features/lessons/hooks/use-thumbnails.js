import { useEffect, useRef, useState } from 'react';
import { createThumbnail } from '../slide-sources.js';

// Tạo lần lượt từng ảnh để máy tính bảng không phải giải mã nhiều ảnh lớn cùng lúc.
export function useThumbnails(items) {
  const [thumbnails, setThumbnails] = useState({});
  const started = useRef(new Set());
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    for (const { id, file, kind } of items) {
      if (kind !== 'images' || started.current.has(id)) continue;
      started.current.add(id);
      queue.current = queue.current.then(async () => {
        const url = await createThumbnail(file).catch(() => null);
        setThumbnails((current) => ({ ...current, [id]: url }));
      });
    }
  }, [items]);

  return thumbnails;
}
