import '@mindtech/design-tokens/fonts.css';
import '@mindtech/design-tokens/tokens.css';
import '@mindtech/design-tokens/base.css';
import './global.css';
import { SiteFooter } from '../components/site-footer.jsx';
import { SiteHeader } from '../components/site-header.jsx';

const DESCRIPTION = 'Hệ thống học tập trực tuyến của Trung tâm Giáo dục Công nghệ MindTech cho các khóa công nghệ, lập trình và Robotics.';

export function generateMetadata() {
  return {
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: 'MindTech Robotics LMS', template: '%s | MindTech' },
    description: DESCRIPTION,
    openGraph: { type: 'website', locale: 'vi_VN', siteName: 'MindTech', title: 'MindTech Robotics LMS', description: DESCRIPTION },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
