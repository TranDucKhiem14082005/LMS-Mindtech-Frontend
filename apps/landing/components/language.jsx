'use client';

import { createContext, useContext } from 'react';
import { translate } from '@mindtech/design-tokens/i18n.js';
import { EN } from '../lib/en.js';

const LanguageContext = createContext('vi');

export const LanguageProvider = ({ language, children }) => <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
export const useLanguage = () => useContext(LanguageContext);

export function useText() {
  const dictionary = useLanguage() === 'en' ? EN : null;
  return (text, params) => translate(dictionary, text, params);
}
