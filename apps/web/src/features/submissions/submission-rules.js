import { CircleCheck, Clock, RotateCcw } from 'lucide-react';
import { t } from '../../i18n/i18n.js';

export const MAX_ITEMS = 20;
export const MAX_FILES = 10;
export const MAX_TEXT = 2000;
export const FILE_RULES = [
  { extensions: ['jpg', 'jpeg', 'png', 'webp'], maxMb: 15 },
  { extensions: ['mp4', 'mov', 'webm'], maxMb: 100 },
  { extensions: ['pdf', 'docx', 'pptx', 'zip'], maxMb: 50 },
];
export const ITEM_TYPES = { text: t('Trả lời ngắn'), file: t('Nộp tệp') };
export const SUBMISSION_STATUS = {
  pending: { label: t('Chờ đánh giá'), tone: 'warm', icon: Clock },
  passed: { label: t('Đạt'), tone: 'success', icon: CircleCheck },
  redo: { label: t('Cần làm lại'), tone: 'error', icon: RotateCcw },
  replaced: { label: t('Đã nộp bài mới hơn'), tone: 'neutral' },
};
