import { splitBold } from '../lib/content.js';

export function RichText({ children }) {
  return splitBold(children).map(({ text, isBold }, index) => (isBold ? <strong key={index}>{text}</strong> : text));
}
