import { courseImageName } from '@mindtech/design-tokens/course-image-name.js';
import threeD from '@mindtech/design-tokens/images/course-3d.webp';
import ai from '@mindtech/design-tokens/images/course-ai.webp';
import app from '@mindtech/design-tokens/images/course-app.webp';
import coding from '@mindtech/design-tokens/images/course-coding.webp';
import design from '@mindtech/design-tokens/images/course-design.webp';
import digital from '@mindtech/design-tokens/images/course-digital.webp';
import robotics from '@mindtech/design-tokens/images/course-robotics.webp';

const IMAGES = { '3d': threeD, ai, app, coding, design, digital, robotics };

export const defaultCourseImage = (course) => IMAGES[courseImageName(course)];
