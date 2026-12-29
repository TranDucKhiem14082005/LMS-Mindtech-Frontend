import 'server-only';
import { cache } from 'react';
import { createPublicApi } from './create-public-api.js';

const publicApi = createPublicApi(process.env.API_INTERNAL_URL || 'http://localhost:4000');

export const getCourses = publicApi.getCourses;
export const getCourse = cache(publicApi.getCourse);
