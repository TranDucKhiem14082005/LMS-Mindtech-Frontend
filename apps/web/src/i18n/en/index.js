import admin from './admin.js';
import common from './common.js';
import learning from './learning.js';
import teaching from './teaching.js';

export default { ...common, ...admin, ...teaching, ...learning };
