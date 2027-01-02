import { CircleCheck, Clock, RotateCcw } from 'lucide-react';

export const MAX_ITEMS = 20;
export const MAX_FILES = 10;
export const MAX_TEXT = 2000;
export const FILE_RULES = [
  { extensions: ['jpg', 'jpeg', 'png', 'webp'], maxMb: 15 },
  { extensions: ['mp4', 'mov', 'webm'], maxMb: 100 },
  { extensions: ['pdf', 'docx', 'pptx', 'zip'], maxMb: 50 },
];
export const ITEM_TYPES = { text: 'Trả lời ngắn', file: 'Nộp tệp' };
export const SUBMISSION_STATUS = {
  pending: { label: 'Chờ đánh giá', tone: 'warm', icon: Clock },
  passed: { label: 'Đạt', tone: 'success', icon: CircleCheck },
  redo: { label: 'Cần làm lại', tone: 'error', icon: RotateCcw },
  replaced: { label: 'Đã nộp bài mới hơn', tone: 'neutral' },
};
