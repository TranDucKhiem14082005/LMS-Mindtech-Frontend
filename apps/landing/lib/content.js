export const TRIAL_HREF = '/lien-he#dang-ky-hoc-thu';
export const DIGITAL_FLUENCY_GRADES = [4, 5, 6, 7, 8, 9];

export const phoneHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '').replace(/^0/, '+84')}`;

// Dòng trống tách đoạn, **chữ** là in đậm; phần còn lại giữ nguyên như chữ thường.
export const splitParagraphs = (text) => text.split(/\r?\n\s*\r?\n/).map((part) => part.trim()).filter(Boolean);
export const splitBold = (text) => text.split(/\*\*(.+?)\*\*/).map((part, index) => ({ text: part, isBold: index % 2 === 1 })).filter((part) => part.text);
