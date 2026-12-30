import 'server-only';
import { cache } from 'react';
import { mergeSiteContent } from '@mindtech/design-tokens/site-content.js';
import { createPublicApi } from './create-public-api.js';

const publicApi = createPublicApi(process.env.API_INTERNAL_URL || 'http://localhost:4000');

export const getCourses = publicApi.getCourses;
export const getCourse = cache(publicApi.getCourse);
// API lỗi thì hiện nội dung gốc, trang giới thiệu không bao giờ trống.
export const getSite = cache(async () => mergeSiteContent((await publicApi.getSiteContent()).data));
