import { mergeSiteContent } from '@mindtech/design-tokens/site-content.js';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ActionMenu } from '../../components/action-menu.jsx';
import { Alert } from '../../components/alert.jsx';
import buttonStyles from '../../components/button.module.css';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { QueryView } from '../../components/states.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { listSiteSections, resetSiteSection } from '../../features/site-content/api/site-content-api.js';
import { CourseArranger } from '../../features/site-content/components/course-arranger.jsx';
import { Part, PartNav } from '../../features/site-content/components/part-nav.jsx';
import { SiteForm } from '../../features/site-content/components/site-form.jsx';
import { partIdOf, SITE_SECTIONS } from '../../features/site-content/site-sections.js';
import { cx } from '../../utils/class-names.js';
import { formatDateTime } from '../../utils/format.js';
import { LANDING_URL } from '../../utils/landing-url.js';
import styles from './course-form-page.module.css';

const COURSE_LIST = { id: partIdOf('list'), text: 'Vị trí khóa học' };
const partsOf = ({ key, groups }) => [...(key === 'courses' ? [COURSE_LIST] : []), ...groups.map(({ id, title }) => ({ id: partIdOf(id), text: title }))];
const TABS = SITE_SECTIONS.map(({ key, label }) => ({ id: key, text: label }));

export function SiteContentPage() {
  const [searchParams] = useSearchParams();
  const query = useQuery({ queryKey: ['site-content'], queryFn: ({ signal }) => listSiteSections(signal), refetchOnWindowFocus: false });
  const [isResetting, setIsResetting] = useState(false);
  const [version, setVersion] = useState(0);
  const section = SITE_SECTIONS.find(({ key }) => key === searchParams.get('tab')) ?? SITE_SECTIONS[0];
  const saved = query.data?.find(({ key }) => key === section.key);

  return (
    <>
      <PageHeader title="Trang giới thiệu" lead="Sửa nội dung, ảnh, nút và bố cục của website mà phụ huynh, học sinh xem trước khi đăng nhập.">
        <a href={`${LANDING_URL}${section.path}`} target="_blank" rel="noreferrer" className={cx(buttonStyles.button, buttonStyles.secondary)}>
          <ExternalLink size={20} aria-hidden="true" />
          Xem trang
        </a>
        <ActionMenu label="Thao tác khác" items={[{ label: 'Khôi phục nội dung gốc', icon: RotateCcw, danger: true, disabled: !saved, onSelect: () => setIsResetting(true) }]} />
      </PageHeader>
      <TabNav label="Các trang" tabs={TABS} current={section.key} />
      <QueryView query={query}>
        {(sections) => (
          <div className={styles.page}>
            {saved && (
              <Alert>
                Sửa lần cuối {formatDateTime(saved.updatedAt)}
                {saved.updatedBy && ` bởi ${saved.updatedBy.fullName}`}.
              </Alert>
            )}
            <PartNav key={section.key} label="Các phần của trang" parts={partsOf(section)} />
            {section.key === 'courses' && (
              <Part id={COURSE_LIST.id}>
                <CourseArranger />
              </Part>
            )}
            <SiteForm key={`${section.key}-${version}`} section={section} content={mergeSiteContent(Object.fromEntries(sections.map(({ key, content }) => [key, content])))[section.key]} />
          </div>
        )}
      </QueryView>
      {isResetting && (
        <DeleteDialog
          title="Khôi phục nội dung gốc?"
          name={section.label}
          confirmLabel="Khôi phục"
          remove={() => resetSiteSection(section.key)}
          successMessage={`Đã khôi phục ${section.label}.`}
          onDeleted={async () => {
            await query.refetch();
            setVersion((current) => current + 1);
          }}
          onClose={() => setIsResetting(false)}
        >
          <p>Mọi nội dung và bố cục đã sửa ở phần này sẽ mất. Các trang khác không đổi.</p>
        </DeleteDialog>
      )}
    </>
  );
}
