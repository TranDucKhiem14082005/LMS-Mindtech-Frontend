import '@mindtech/design-tokens/fonts.css';
import '@mindtech/design-tokens/tokens.css';
import '@mindtech/design-tokens/base.css';
import './styles/global.css';
import { loadLanguage } from './i18n/i18n.js';

const start = () => import('./start.jsx');

// Không tải được từ điển thì vẫn mở app bằng tiếng Việt.
loadLanguage().then(start, start);
