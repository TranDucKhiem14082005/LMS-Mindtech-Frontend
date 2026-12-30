import { siteImageUrl } from '@mindtech/design-tokens/site-content.js';
import about from '@mindtech/design-tokens/images/about.webp';
import threeD from '@mindtech/design-tokens/images/course-3d.webp';
import ai from '@mindtech/design-tokens/images/course-ai.webp';
import app from '@mindtech/design-tokens/images/course-app.webp';
import coding from '@mindtech/design-tokens/images/course-coding.webp';
import design from '@mindtech/design-tokens/images/course-design.webp';
import digital from '@mindtech/design-tokens/images/course-digital.webp';
import robotics from '@mindtech/design-tokens/images/course-robotics.webp';
import workshop from '@mindtech/design-tokens/images/event-workshop.webp';
import hero from '@mindtech/design-tokens/images/hero.webp';
import logo from '@mindtech/design-tokens/images/logo.webp';

const BUILT_IN = {
  hero: ['Ảnh đầu trang chủ', hero],
  about: ['Ảnh trang Giới thiệu', about],
  digital: ['Kỹ năng số', digital],
  coding: ['Lập trình', coding],
  robotics: ['Robotics', robotics],
  ai: ['AI', ai],
  design: ['Thiết kế', design],
  '3d': ['Thiết kế 3D', threeD],
  app: ['Ứng dụng', app],
  workshop: ['Workshop', workshop],
  logo: ['Logo MindTech', logo],
};

export const isBuiltIn = (name) => Object.hasOwn(BUILT_IN, name);
export const imageSrc = (name) => (isBuiltIn(name) ? BUILT_IN[name][1] : siteImageUrl(name));
export const BUILT_IN_OPTIONS = Object.entries(BUILT_IN).map(([name, [label]]) => [name, label]);
