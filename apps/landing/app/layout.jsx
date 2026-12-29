import '@mindtech/design-tokens/fonts.css';
import '@mindtech/design-tokens/tokens.css';
import '@mindtech/design-tokens/base.css';
import './global.css';
import { SiteFooter } from '../components/site-footer.jsx';
import { SiteHeader } from '../components/site-header.jsx';
import { getSite } from '../lib/public-api.js';

// Admin sửa nội dung lúc nào cũng được nên mọi trang đọc lại khi có người mở.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { description } = (await getSite()).general;
  return {
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: 'MindTech Robotics LMS', template: '%s | MindTech' },
    description,
    openGraph: { type: 'website', locale: 'vi_VN', siteName: 'MindTech', title: 'MindTech Robotics LMS', description },
  };
}

export default async function RootLayout({ children }) {
  const { general } = await getSite();
  return (
    <html lang="vi">
      <body>
        <SiteHeader logo={general.logo} />
        <main id="main">{children}</main>
        <SiteFooter content={general} />
      </body>
    </html>
  );
}
