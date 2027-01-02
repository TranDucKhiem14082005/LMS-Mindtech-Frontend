import { mergeSiteContent, translationKey } from '@mindtech/design-tokens/site-content.js';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ActionMenu } from '../../components/action-menu.jsx';
import { Alert } from '../../components/alert.jsx';
import buttonStyles from '../../components/button.module.css';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { QuickViews } from '../../components/quick-views.jsx';
import { QueryView } from '../../components/states.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { listSiteSections, resetSiteSection } from '../../features/site-content/api/site-content-api.js';
import { CourseArranger } from '../../features/site-content/components/course-arranger.jsx';
import { EnglishForm } from '../../features/site-content/components/english-form.jsx';
import { Part, PartNav } from '../../features/site-content/components/part-nav.jsx';
import { SiteForm } from '../../features/site-content/components/site-form.jsx';
import { countMissing, englishGroupsOf, englishOf, toEnglishValues } from '../../features/site-content/site-english.js';
import { partIdOf, SITE_SECTIONS } from '../../features/site-content/site-sections.js';
import { t } from '../../i18n/i18n.js';
import { cx } from '../../utils/class-names.js';
import { formatDateTime } from '../../utils/format.js';
import { LANDING_URL } from '../../utils/landing-url.js';
import styles from './course-form-page.module.css';

const COURSE_LIST = { id: partIdOf('list'), text: t('Vị trí khóa học') };
const toParts = (groups) => groups.map(({ id, title }) => ({ id: partIdOf(id), text: title }));
const partsOf = ({ key, groups }) => [...(key === 'courses' ? [COURSE_LIST] : []), ...toParts(groups)];
const TABS = SITE_SECTIONS.map(({ key, label }) => ({ id: key, text: label }));

function SectionEditor({ section, sections, isEnglish, version }) {
  const content = mergeSiteContent(Object.fromEntries(sections.map((item) => [item.key, item.content])))[section.key];
  const english = englishOf(sections, section.key);
  const groups = englishGroupsOf(section, content);
  const missing = countMissing(toEnglishValues(groups.flatMap(({ texts }) => texts), english?.content));
  const saved = isEnglish ? english : sections.find(({ key }) => key === section.key);
  const formKey = `${section.key}-${version}`;

  return (
    <div className={styles.page}>
      <QuickViews
        label={t('Bản ngôn ngữ')}
        current={isEnglish ? 'en' : 'vi'}
        views={[
          { id: 'vi', text: 'Tiếng Việt', params: { lang: '' } },
          { id: 'en', text: missing > 0 ? t('English, chưa dịch') : 'English', count: missing, params: { lang: 'en' } },
        ]}
      />
      {saved && (
        <Alert>
          {t('Sửa lần cuối {updatedAt}', { updatedAt: formatDateTime(saved.updatedAt) })}
          {saved.updatedBy && t(' bởi {fullName}', { fullName: saved.updatedBy.fullName })}.
        </Alert>
      )}
      <PartNav key={`${section.key}-${isEnglish}`} label={t('Các phần của trang')} parts={isEnglish ? toParts(groups) : partsOf(section)} />
      {isEnglish ? (
        <EnglishForm key={formKey} section={section} groups={groups} saved={english?.content} />
      ) : (
        <>
          {section.key === 'courses' && (
            <Part id={COURSE_LIST.id}>
              <CourseArranger />
            </Part>
          )}
          <SiteForm key={formKey} section={section} content={content} />
        </>
      )}
    </div>
  );
}

export function SiteContentPage() {
  const [searchParams] = useSearchParams();
  const query = useQuery({ queryKey: ['site-content'], queryFn: ({ signal }) => listSiteSections(signal), refetchOnWindowFocus: false });
  const [isResetting, setIsResetting] = useState(false);
  const [version, setVersion] = useState(0);
  const section = SITE_SECTIONS.find(({ key }) => key === searchParams.get('tab')) ?? SITE_SECTIONS[0];
  const isEnglish = searchParams.get('lang') === 'en';
  const canReset = query.data?.some(({ key }) => key === section.key || key === translationKey(section.key));

  return (
    <>
      <PageHeader title={t('Trang giới thiệu')} lead={t('Sửa nội dung, ảnh, nút và bố cục của website mà phụ huynh, học sinh xem trước khi đăng nhập.')}>
        <a href={`${LANDING_URL}${section.path}`} target="_blank" rel="noreferrer" className={cx(buttonStyles.button, buttonStyles.secondary)}>
          <ExternalLink size={20} aria-hidden="true" />
          {t('Xem trang')}
        </a>
        <ActionMenu label={t('Thao tác khác')} items={[{ label: t('Khôi phục nội dung gốc'), icon: RotateCcw, danger: true, disabled: !canReset, onSelect: () => setIsResetting(true) }]} />
      </PageHeader>
      <TabNav label={t('Các trang')} tabs={TABS} current={section.key} search={isEnglish ? '&lang=en' : ''} />
      <QueryView query={query}>
        {(sections) => <SectionEditor section={section} sections={sections} isEnglish={isEnglish} version={version} />}
      </QueryView>
      {isResetting && (
        <DeleteDialog
          title={t('Khôi phục nội dung gốc?')}
          name={section.label}
          confirmLabel={t('Khôi phục')}
          remove={() => resetSiteSection(section.key)}
          successMessage={t('Đã khôi phục {label}.', { label: section.label })}
          onDeleted={async () => {
            await query.refetch();
            setVersion((current) => current + 1);
          }}
          onClose={() => setIsResetting(false)}
        >
          <p>{t('Mọi nội dung, bố cục và bản tiếng Anh đã sửa ở phần này sẽ mất. Các trang khác không đổi.')}</p>
        </DeleteDialog>
      )}
    </>
  );
}
