import { t } from '../../i18n/i18n.js';

const MB = 1024 * 1024;
const IMAGES = ['jpg', 'jpeg', 'png', 'webp'];
const DOCUMENTS = ['pptx', 'pdf'];
const MAX_DOCUMENT_MB = { pptx: 100, pdf: 50 };
export const MAX_IMAGES = 100;
const MAX_IMAGE_MB = 15;
const MAX_TOTAL_MB = 200;
const THUMBNAIL_WIDTH = 160;

export const ACCEPT = [...DOCUMENTS, ...IMAGES].map((extension) => `.${extension}`).join(',');
export const IMAGE_ACCEPT = IMAGES.map((extension) => `.${extension}`).join(',');

const extensionOf = ({ name }) => name.split('.').pop().toLowerCase();
export const kindOf = (file) => (DOCUMENTS.includes(extensionOf(file)) ? extensionOf(file) : 'images');
export const titleOf = ({ name }) => name.replace(/\.\w+$/, '').trim().slice(0, 200);

const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
let sequence = 0;
const toItem = (file) => ({ id: `tep-${(sequence += 1)}`, file, kind: kindOf(file) });

function problemOf(file) {
  const extension = extensionOf(file);
  if (!DOCUMENTS.includes(extension) && !IMAGES.includes(extension)) {
    return t('Không dùng được tệp "{name}". Chọn PowerPoint (.pptx), PDF hoặc ảnh jpg, png, webp.', { name: file.name });
  }
  const maxMb = MAX_DOCUMENT_MB[extension] ?? MAX_IMAGE_MB;
  if (file.size > maxMb * MB) return t('Tệp "{name}" quá lớn. Tối đa {maxMb} MB.', { name: file.name, maxMb });
  return null;
}

// Trả về danh sách mới, hoặc lỗi và giữ nguyên danh sách cũ.
export function addFiles(current, files) {
  const fail = (error) => ({ items: current, error });
  const problem = files.map(problemOf).find(Boolean);
  if (problem) return fail(problem);

  const hasImages = current.some(({ kind }) => kind === 'images');
  if (files.some((file) => kindOf(file) !== 'images')) {
    if (files.length > 1 || hasImages) return fail(t('PowerPoint và PDF chỉ tải từng tệp một. Chỉ ảnh mới ghép được nhiều tệp.'));
    return { items: [toItem(files[0])], error: null };
  }

  // Ảnh chọn cùng lúc xếp theo tên: "2.jpg" đứng trước "10.jpg".
  const added = files.toSorted((a, b) => collator.compare(a.name, b.name)).map(toItem);
  const items = hasImages ? [...current, ...added] : added;
  if (items.length > MAX_IMAGES) return fail(t('Mỗi bài tối đa {MAX_IMAGES} ảnh.', { MAX_IMAGES }));
  if (items.reduce((total, { file }) => total + file.size, 0) > MAX_TOTAL_MB * MB) return fail(t('Tổng dung lượng ảnh tối đa {MAX_TOTAL_MB} MB.', { MAX_TOTAL_MB }));
  return { items, error: null };
}

// Dùng ảnh data: thu nhỏ vì CSP không cho blob:, và để không giữ ảnh gốc trong bộ nhớ.
export async function createThumbnail(file) {
  const bitmap = await createImageBitmap(file, { resizeWidth: THUMBNAIL_WIDTH, resizeQuality: 'medium' });
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.7);
}
