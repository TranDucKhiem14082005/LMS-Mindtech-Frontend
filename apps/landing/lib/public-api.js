import 'server-only';
import { cache } from 'react';
import { mergeSiteContent, translateSiteContent } from '@mindtech/design-tokens/site-content.js';
import { SITE_EN } from '@mindtech/design-tokens/site-content-en.js';
import { createPublicApi } from './create-public-api.js';
import { getLanguage } from './language.js';

const publicApi = createPublicApi(process.env.API_INTERNAL_URL || 'http://localhost:4000');

export const getCourses = publicApi.getCourses;
export const getCourse = cache(publicApi.getCourse);
// API lỗi thì hiện nội dung gốc, trang giới thiệu không bao giờ trống.
export const getSite = cache(async () => {
  const { data } = await publicApi.getSiteContent();
  const site = mergeSiteContent(data);
  return getLanguage() === 'en' ? translateSiteContent(site, data, SITE_EN) : site;
});
