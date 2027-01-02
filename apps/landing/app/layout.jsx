import '@mindtech/design-tokens/fonts.css';
import '@mindtech/design-tokens/tokens.css';
import '@mindtech/design-tokens/base.css';
import './global.css';
import { LanguageProvider } from '../components/language.jsx';
import { SiteFooter } from '../components/site-footer.jsx';
import { SiteHeader } from '../components/site-header.jsx';
import { getLanguage, getTheme } from '../lib/language.js';
import { getSite } from '../lib/public-api.js';

// Admin sửa nội dung lúc nào cũng được nên mọi trang đọc lại khi có người mở.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { siteName, description } = (await getSite()).general;
  return {
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: siteName, template: `%s | ${siteName}` },
    description: description || undefined,
    openGraph: { type: 'website', locale: getLanguage() === 'en' ? 'en_US' : 'vi_VN', siteName },
  };
}

export default async function RootLayout({ children }) {
  const { general, layout } = await getSite();
  const language = getLanguage();
  const theme = getTheme();
  return (
    <html lang={language} data-theme={theme === 'dark' ? 'dark' : 'light'} suppressHydrationWarning>
      <head>{theme === 'system' && <script src="/appearance.js" />}</head>
      <body>
        <LanguageProvider language={language}>
          <SiteHeader logo={general.logo} siteName={general.siteName} menu={layout.menu} buttons={layout.buttons} />
          <main id="main">{children}</main>
          <SiteFooter general={general} layout={layout} />
        </LanguageProvider>
      </body>
    </html>
  );
}
