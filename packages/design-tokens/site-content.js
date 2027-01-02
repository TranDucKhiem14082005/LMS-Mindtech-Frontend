export const TRIAL_LINK = '/lien-he#dang-ky-hoc-thu';
// Landing đổi đường dẫn này thành địa chỉ thật của hệ thống học tập.
export const APP_LINK = '/app/';

// Các khối nằm dưới phần đầu trang. Admin ẩn, hiện và đổi thứ tự được; giá trị ở đây là thứ tự gốc.
export const PAGE_SECTIONS = {
  home: ['strengths', 'concerns', 'programs', 'courses', 'learning', 'blocks', 'cta'],
  about: ['story', 'values', 'blocks', 'cta'],
  courses: ['list', 'blocks', 'cta'],
  path: ['foundation', 'tracks', 'suggestions', 'reasons', 'blocks', 'cta'],
  activities: ['events', 'blocks', 'cta'],
  contact: ['contact', 'blocks'],
};
const sectionsOf = (page) => PAGE_SECTIONS[page].map((key) => ({ key, isVisible: true }));

// Nội dung gốc của Landing. Phần nào Admin đã sửa thì API trả về và thay cả phần đó.
export const SITE_DEFAULTS = {
  layout: {
    menu: [
      { label: 'Trang chủ', link: '/' },
      { label: 'Giới thiệu', link: '/gioi-thieu' },
      { label: 'Khóa học', link: '/khoa-hoc' },
      { label: 'Lộ trình', link: '/lo-trinh' },
      { label: 'Hoạt động', link: '/hoat-dong' },
      { label: 'Liên hệ', link: '/lien-he' },
    ],
    buttons: [{ label: 'Đăng ký học thử', link: TRIAL_LINK }, { label: 'Đăng nhập', link: APP_LINK }],
    contactTitle: 'Liên hệ',
    addressTitle: 'Địa chỉ',
    socialTitle: 'Kết nối với MindTech',
    copyright: '',
  },
  general: {
    siteName: 'MindTech Robotics LMS',
    logo: 'logo',
    slogan: 'Trung tâm Giáo dục Công nghệ MindTech. Khơi nguồn tư duy - Kiến tạo tương lai.',
    description: 'Hệ thống học tập trực tuyến của Trung tâm Giáo dục Công nghệ MindTech cho các khóa công nghệ, lập trình và Robotics.',
    phone: '0384 172 272',
    email: 'mindtechcenter.nt@gmail.com',
    address: '16 Trịnh Hoài Đức, Phường Bắc Nha Trang, Tỉnh Khánh Hòa',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=16+Tr%E1%BB%8Bnh+Ho%C3%A0i+%C4%90%E1%BB%A9c+Nha+Trang',
    facebook: 'https://www.facebook.com/MindTechNhaTrang',
    hours: ['Thứ 2 - Thứ 6: 14h - 21h', 'Thứ 7 và Chủ nhật: 8h - 21h'],
    branches: [],
    extras: [],
    ctaTitle: 'Chưa biết con nên bắt đầu từ khóa nào?',
    ctaText: 'MindTech sẽ tư vấn lộ trình phù hợp dựa trên độ tuổi, năng lực hiện tại và sở thích của học sinh.',
    ctaButton: 'Đăng ký học thử',
    ctaLink: TRIAL_LINK,
  },
  home: {
    seoTitle: '',
    seoText: '',
    buttons: [{ label: 'Đăng ký học thử', link: TRIAL_LINK }, { label: 'Xem lộ trình học', link: '/lo-trinh' }],
    title: 'Công nghệ',
    highlight: 'dành cho tương lai',
    lead: 'MindTech đồng hành giúp học sinh phát triển kỹ năng số, lập trình, AI & Robotics qua trải nghiệm dự án thực tế.',
    image: 'hero',
    strengths: [
      { icon: 'users', title: 'Lớp nhỏ' },
      { icon: 'heart', title: 'Giáo viên tận tâm' },
      { icon: 'route', title: 'Lộ trình theo tuổi' },
      { icon: 'hammer', title: 'Dạy theo dự án' },
    ],
    concernsTitle: 'Vì sao phụ huynh chọn MindTech?',
    concernsLead: 'Thấu hiểu nỗi băn khoăn của phụ huynh',
    concerns: [
      { icon: 'game', title: 'Thói quen công nghệ', text: 'Con đang dùng công nghệ chủ yếu để giải trí, chưa định hướng học tập tích cực.', answer: 'MindTech giúp con biến công nghệ thành công cụ học tập và sáng tạo.' },
      { icon: 'compass', title: 'Lựa chọn lộ trình', text: 'Phụ huynh chưa biết lựa chọn Scratch, Python, Robotics, AI hay lộ trình phù hợp cho con.', answer: 'MindTech xây dựng lộ trình cá nhân hóa rõ ràng theo độ tuổi và năng lực.' },
    ],
    programsTitle: 'Khám phá chương trình học',
    programsLead: 'Bắt đầu từ nền tảng kỹ năng số, sau đó chọn nhánh chuyên sâu theo sở thích, độ tuổi và năng lực.',
    programs: [
      { name: 'Digital Fluency', tagline: 'Kỹ năng số nền tảng', image: 'digital', text: 'Sử dụng công nghệ an toàn, hiệu quả, biết tìm kiếm thông tin, tạo sản phẩm số và học tập trong môi trường số.' },
      { name: 'Lập trình', tagline: 'Scratch, Python, C++', image: 'coding', text: 'Rèn tư duy logic, giải quyết vấn đề và tạo ra sản phẩm lập trình như game, ứng dụng, mô phỏng.' },
      { name: 'Robotics & IoT', tagline: 'Lắp ráp, lập trình robot', image: 'robotics', text: 'Tự tay lắp ráp, lập trình, thử nghiệm và cải tiến robot qua các nhiệm vụ thực tế.' },
      { name: 'AI ứng dụng', tagline: 'AI for School', image: 'ai', text: 'Hiểu và sử dụng AI đúng cách trong học tập, tìm kiếm ý tưởng, sáng tạo nội dung và làm dự án.' },
      { name: 'Thiết kế số & 3D', tagline: 'Canva, poster, 3D Design', image: 'design', text: 'Phát triển khả năng trình bày, thiết kế poster, bài thuyết trình và làm quen thiết kế 3D, in 3D.' },
      { name: 'Ứng dụng số', tagline: 'Web App', image: 'app', text: 'Làm quen với tư duy xây dựng ứng dụng web và các dự án công nghệ tích hợp.' },
    ],
    coursesTitle: 'Khóa học tại MindTech',
    featured: [],
    coursesButton: 'Xem tất cả khóa học',
    learningTitle: 'Cách học trên hệ thống',
    learningLead: 'Học sinh của MindTech xem bài, thực hành và ôn tập trực tuyến bằng tài khoản do trung tâm cấp.',
    learning: [
      { icon: 'book', title: 'Học theo lộ trình', text: 'Mỗi khóa học là một danh sách bài theo thứ tự. Học sinh luôn biết mình đang ở đâu.' },
      { icon: 'play', title: 'Giáo viên mở từng bài', text: 'Bài học được mở khi đến lượt, có văn bản, hình ảnh, video và hướng dẫn thực hành.' },
      { icon: 'checklist', title: 'Ôn tập sau mỗi bài', text: 'Làm câu hỏi, xem kết quả ngay và làm lại bao nhiêu lần cũng được.' },
    ],
    learningButtons: [{ label: 'Vào học', link: APP_LINK }],
    blocks: [],
    sections: sectionsOf('home'),
  },
  about: {
    seoTitle: 'Giới thiệu',
    seoText: 'Câu chuyện thành lập và giá trị mà MindTech theo đuổi.',
    buttons: [{ label: 'Xem lộ trình học', link: '/lo-trinh' }, { label: 'Liên hệ MindTech', link: '/lien-he' }],
    title: 'Về MindTech',
    lead: 'Khơi nguồn tư duy - Kiến tạo tương lai',
    image: 'about',
    storyTitle: 'Câu chuyện thành lập MindTech',
    storyLead: 'Từ tình bạn tuổi thơ đến hành trình mở ra tương lai cho trẻ em.',
    story: [
      '**MindTech không bắt đầu từ một ý tưởng thật lớn lao.** MindTech bắt đầu từ một nhóm bạn đã cùng nhau lớn lên từ những năm tiểu học, cùng đi qua những ngày thơ ấu rất đỗi bình thường: những buổi tan trường, những trò chơi dân gian, những lần vui buồn, giận hờn rồi lại làm hòa.',
      'Ngày ấy, công nghệ là một điều gì đó rất xa lạ. Tuổi thơ của chúng tôi không có robot, không có lập trình, không có trí tuệ nhân tạo; chỉ có những trò chơi giản dị, sự tò mò tự nhiên và những ước mơ rất trong trẻo.',
      'Rồi mỗi người đi một con đường, trưởng thành theo cách riêng của mình. Nhưng trong lòng chúng tôi vẫn luôn có một điều được ấp ủ từ rất lâu: **cùng nhau làm giáo dục.**',
      'Chúng tôi muốn tạo nên một nơi mà trẻ em không chỉ đến để học công nghệ, mà còn được khám phá, được thử, được sai, được cười, được lớn lên cùng bạn bè.',
    ].join('\n\n'),
    quote: 'MindTech ra đời từ tình bạn, từ ký ức tuổi thơ và từ niềm tin rằng mỗi đứa trẻ đều xứng đáng có một nơi để khám phá tương lai theo cách vui vẻ, tự tin và nhân văn.',
    valuesTitle: 'Giá trị mà MindTech theo đuổi',
    values: [
      { icon: 'brain', title: 'Tư duy' },
      { icon: 'code', title: 'Thực hành' },
      { icon: 'idea', title: 'Sáng tạo' },
      { icon: 'heart', title: 'Đồng hành' },
    ],
    blocks: [],
    sections: sectionsOf('about'),
  },
  courses: {
    seoTitle: 'Khóa học',
    seoText: 'Danh sách khóa học công nghệ, lập trình và Robotics tại MindTech.',
    buttons: [{ label: 'Đăng ký học thử', link: TRIAL_LINK }, { label: 'Xem lộ trình học', link: '/lo-trinh' }],
    title: 'Khóa học tại MindTech',
    lead: 'Các khóa học công nghệ được thiết kế theo độ tuổi, giúp học sinh xây dựng nền tảng kỹ năng số, phát triển tư duy lập trình, Robotics, AI và năng lực sáng tạo.',
    image: 'coding',
    searchLabel: 'Tìm theo tên hoặc mã khóa học',
    searchButton: 'Tìm',
    allLabel: 'Tất cả',
    moreLabel: 'Xem chi tiết',
    emptyTitle: 'Danh sách đang được cập nhật',
    emptyText: 'Các khóa học sẽ sớm có tại đây.',
    notFoundTitle: 'Không tìm thấy khóa học phù hợp',
    notFoundText: 'Thử tìm bằng từ khóa khác.',
    trialLabel: 'Đăng ký học thử',
    loginLabel: 'Đăng nhập để học',
    audienceLabel: 'Đối tượng',
    durationLabel: 'Thời lượng',
    objectivesLabel: 'Mục tiêu',
    prerequisitesLabel: 'Yêu cầu đầu vào',
    overviewLabel: 'Nội dung tổng quan',
    outcomesTitle: 'Chuẩn đầu ra cuối khóa',
    outcomesLead: 'Những điều học sinh làm được sau khi học xong.',
    modulesTitle: 'Nội dung theo nhóm buổi',
    modulesLead: 'Nội dung học và sản phẩm đầu ra của từng nhóm buổi.',
    outputLabel: 'Đầu ra',
    afterTitle: 'Sau khóa học',
    foundationLabel: 'Nền tảng chính',
    nextLabel: 'Gợi ý học tiếp',
    blocks: [],
    sections: sectionsOf('courses'),
  },
  path: {
    seoTitle: 'Lộ trình học',
    seoText: 'Lộ trình học công nghệ cho học sinh từ 9 đến 16 tuổi tại MindTech.',
    buttons: [{ label: 'Nhận tư vấn lộ trình học', link: TRIAL_LINK }],
    eyebrow: 'Dành cho học sinh từ 9-16 tuổi',
    title: 'Lộ trình học tại MindTech',
    lead: 'Giúp học sinh xây dựng nền tảng kỹ năng số vững chắc, đồng thời phát triển theo sở thích và thế mạnh riêng.',
    image: 'robotics',
    foundationTitle: '1. Nhánh nền tảng: Năng lực số - Digital Fluency',
    foundationLead: 'Trước khi học sâu hơn về lập trình, robotics hay AI, học sinh cần có kỹ năng số phù hợp với lứa tuổi.',
    foundationNote: 'Học sinh nên học **Digital Fluency theo đúng cấp lớp** để xây dựng nền tảng kỹ năng số vững chắc và bền vững.',
    grades: [4, 5, 6, 7, 8, 9].map((grade) => ({ label: `Lớp ${grade}`, title: `DF${grade}`, link: `/khoa-hoc?q=Digital%20Fluency%20${grade}` })),
    skills: [
      { icon: 'shield', title: 'Sử dụng máy tính an toàn', text: 'Hiểu cách sử dụng máy tính cơ bản, tài khoản, dữ liệu và an toàn số.' },
      { icon: 'search', title: 'Tìm kiếm và chọn lọc thông tin', text: 'Học cách tìm kiếm, đánh giá nguồn thông tin và lựa chọn thông tin đáng tin cậy.' },
      { icon: 'presentation', title: 'Tạo ra các sản phẩm số', text: 'Tạo bài thuyết trình, tài liệu, sản phẩm học tập và các dự án số.' },
      { icon: 'chat', title: 'Giao tiếp và học tập số', text: 'Giao tiếp, cộng tác và học tập hiệu quả trong môi trường số.' },
      { icon: 'sparkles', title: 'Sử dụng AI có trách nhiệm', text: 'Sử dụng AI như một công cụ hỗ trợ học tập, không phụ thuộc vào AI hoặc sao chép máy móc.' },
    ],
    tracksTitle: '2. Nhánh phát triển theo kỹ năng và sở thích',
    tracksLead: 'Sau khi có nền tảng, học sinh chọn hướng phù hợp với năng lực, cấp lớp và sở thích cá nhân.',
    tracks: [
      { name: 'Lập trình', image: 'coding', courses: ['Scratch', 'Python', 'C/C++', 'Web App'], text: 'Phát triển tư duy logic, kỹ năng giải quyết vấn đề và khả năng tạo ra các sản phẩm công nghệ.' },
      { name: 'Robotics', image: 'robotics', courses: ['Robotics Beta Set', 'RoboSim', 'ORC K2', 'Robotics/IoT Project'], text: 'Phát triển tư duy kỹ thuật, kỹ năng thực hành, thử nghiệm, sửa lỗi và làm việc nhóm.' },
      { name: 'Thiết kế số & AI ứng dụng', image: 'design', courses: ['Canva', '3D Design', 'AI for School Learning', 'TECH4CHANGES'], text: 'Phát triển sự sáng tạo, kỹ năng thuyết trình, khả năng trực quan hóa ý tưởng và ứng dụng công nghệ vào đời sống.' },
    ],
    suggestionsTitle: 'Lộ trình học gợi ý',
    suggestionsLead: 'Một khóa Digital Fluency theo cấp lớp, kết hợp với một vài khóa chuyên sâu dựa trên sở thích của học sinh.',
    suggestions: [
      { title: 'Ví dụ cho học sinh lớp 4', base: 'DF4', options: ['Scratch', 'Robotics Beta Set', 'Canva'], text: 'Làm quen với máy tính, tư duy thuật toán cơ bản và tạo ra những sản phẩm số đầu tiên.' },
      { title: 'Ví dụ cho học sinh lớp 6', base: 'DF6', options: ['Python Kid', 'RoboSim', 'AI for School Learning', '3D Design'], text: 'Học tập hiệu quả trong môi trường số và bắt đầu khám phá lập trình, mô phỏng robot và AI.' },
      { title: 'Ví dụ cho học sinh lớp 9', base: 'DF9', options: ['Python D', 'Robotics/IoT', '3D Design', 'Web App'], text: 'Ứng dụng công nghệ vào các dự án thực tế và chuẩn bị nền tảng cho bậc THPT.' },
    ],
    reasonsTitle: 'Vì sao lộ trình học lại quan trọng?',
    reasons: [
      { icon: 'graduation', title: 'Học tập phù hợp với lứa tuổi', text: 'Mỗi độ tuổi có năng lực học tập, nhu cầu sử dụng công nghệ và cách tiếp nhận khái niệm khác nhau.' },
      { icon: 'target', title: 'Nền tảng vững chắc trước khi học chuyên sâu', text: 'Học sinh không chỉ học cách sử dụng phần mềm, mà còn biết cách tìm kiếm, đánh giá thông tin và tạo ra các sản phẩm số.' },
      { icon: 'rocket', title: 'Phát triển thế mạnh cá nhân', text: 'Có học sinh có thế mạnh về lập trình, có em yêu thích robotics, trong khi những em khác lại quan tâm đến thiết kế, AI hoặc sáng tạo số.' },
    ],
    ctaTitle: 'Bố mẹ không biết con mình nên bắt đầu từ đâu?',
    ctaText: 'MindTech sẽ tư vấn lộ trình học phù hợp dựa trên cấp lớp, năng lực hiện tại và sở thích cá nhân của từng học sinh.',
    ctaButton: 'Đăng ký học thử',
    ctaLink: TRIAL_LINK,
    blocks: [],
    sections: sectionsOf('path'),
  },
  activities: {
    seoTitle: 'Hoạt động',
    seoText: 'Các buổi trải nghiệm, workshop và sự kiện công nghệ dành cho học sinh tại MindTech.',
    buttons: [{ label: 'Xem thêm trên Facebook', link: 'https://www.facebook.com/MindTechNhaTrang' }, { label: 'Xem các khóa học', link: '/khoa-hoc' }],
    emptyTitle: 'Chưa có sự kiện',
    emptyText: 'Các hoạt động mới sẽ sớm có tại đây.',
    title: 'Hoạt động tại MindTech',
    lead: 'Những giờ học sáng tạo, các hoạt động trải nghiệm và những khoảnh khắc đáng nhớ của học sinh.',
    image: 'workshop',
    eventsTitle: 'Sự kiện nổi bật',
    eventsLead: 'Những buổi trải nghiệm, workshop và sự kiện công nghệ dành cho học sinh.',
    events: [
      { date: '10/08/2026', title: 'Hoạt động sáng tạo cùng AI', image: 'ai', text: 'Học sinh làm quen với công cụ AI an toàn, biến ý tưởng thành hình ảnh và sản phẩm sáng tạo.' },
      { date: '03/08/2026 (dự kiến)', title: 'Ngày hội lập trình Scratch', image: 'coding', text: 'Một ngày học vui nhộn với thử thách lập trình game, hoạt hình và kể chuyện tương tác.' },
      { date: '18/07/2026', title: 'Workshop Vẽ áo công nghệ', image: 'workshop', text: 'Học sinh cùng sáng tạo bằng các tranh vẽ rồi trải nghiệm công nghệ in áo kỹ thuật số.' },
      { date: '16/07/2026', title: 'Lớp học trải nghiệm Robotics', image: 'robotics', text: 'Các bạn nhỏ trực tiếp lắp ráp, kiểm thử và điều khiển mô hình Robotics đầu tiên của mình.' },
    ],
    ctaTitle: 'Cùng con khám phá công nghệ tại MindTech',
    ctaText: 'Đăng ký lớp học trải nghiệm để con được trực tiếp lập trình, sáng tạo và làm quen với Robotics.',
    ctaButton: 'Đăng ký học thử',
    ctaLink: TRIAL_LINK,
    blocks: [],
    sections: sectionsOf('activities'),
  },
  contact: {
    seoTitle: 'Liên hệ và đăng ký học thử',
    seoText: 'Đăng ký học thử, nhận tư vấn lộ trình học tại MindTech Nha Trang.',
    title: 'Liên hệ với MindTech',
    lead: 'Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ. Hãy để lại thông tin, đội ngũ MindTech sẽ liên hệ lại trong thời gian sớm nhất.',
    infoTitle: 'Thông tin liên hệ',
    phoneLabel: 'Điện thoại/Zalo',
    emailLabel: 'Email',
    hoursLabel: 'Giờ làm việc',
    addressLabel: 'Địa chỉ',
    mapLabel: 'Mở bản đồ',
    formTitle: 'Đăng ký học thử',
    formParent: 'Họ tên phụ huynh',
    formPhone: 'Số điện thoại/Zalo',
    formStudent: 'Họ tên học sinh',
    formEmail: 'Email',
    hasEmail: true,
    formMessage: 'Lời nhắn',
    formPlaceholder: 'Sở thích hoặc lớp học mong muốn học thử của học sinh',
    hasMessage: true,
    submitLabel: 'Gửi đăng ký học thử',
    doneTitle: 'Đã nhận đăng ký học thử',
    doneText: 'Cảm ơn phụ huynh. Đội ngũ MindTech sẽ liên hệ lại trong thời gian sớm nhất.',
    againLabel: 'Gửi đăng ký khác',
    blocks: [],
    sections: sectionsOf('contact'),
  },
};

// Bản lưu cũ chưa có khối mới hoặc trường mới thì lấy theo nội dung gốc.
function mergeSections(page, saved = []) {
  const known = saved.filter(({ key }) => PAGE_SECTIONS[page].includes(key));
  return [...known, ...sectionsOf(page).filter(({ key }) => !known.some((item) => item.key === key))];
}
const ITEM_DEFAULTS = { blocks: { linkLabel: 'Xem thêm' }, programs: { link: '' } };

function mergePage(page, saved = {}) {
  const content = { ...SITE_DEFAULTS[page], ...saved };
  if (PAGE_SECTIONS[page]) content.sections = mergeSections(page, saved.sections);
  for (const [name, extra] of Object.entries(ITEM_DEFAULTS)) {
    if (content[name]) content[name] = content[name].map((item) => ({ ...extra, ...item }));
  }
  return content;
}

export function mergeSiteContent(saved = {}) {
  const site = Object.fromEntries(Object.keys(SITE_DEFAULTS).map((page) => [page, mergePage(page, saved[page])]));
  // Nút Facebook gốc của trang Hoạt động đi theo trang Facebook ở Thông tin chung.
  if (!saved.activities?.buttons) {
    const original = SITE_DEFAULTS.general.facebook;
    site.activities.buttons = site.activities.buttons.map((item) => (item.link === original ? { ...item, link: site.general.facebook } : item)).filter(({ link }) => link);
  }
  return site;
}

export const siteImageUrl = (id) => `/api/v1/public/site-images/${id}`;

// Các trường không phải chữ hiện cho người xem, không dịch.
const PLAIN_FIELDS = ['image', 'logo', 'icon', 'link', 'ctaLink', 'mapUrl', 'facebook', 'phone', 'email', 'key', 'featured'];

function mapTexts(value, change, field) {
  if (PLAIN_FIELDS.includes(field)) return value;
  if (typeof value === 'string') return value && change(value);
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, change, field));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, mapTexts(item, change, name)]));
  return value;
}

// Các câu cần dịch của một trang, mỗi câu một lần, theo thứ tự trên trang.
export function siteTextsOf(content) {
  const texts = new Set();
  mapTexts(content, (text) => texts.add(text));
  return [...texts];
}

export const translationKey = (page) => `${page}:en`;

// Bản dịch gắn với chính câu tiếng Việt, nên đổi thứ tự hay thêm mục không làm lệch; câu chưa dịch thì giữ tiếng Việt.
export function translateSiteContent(site, saved = {}, defaults = {}) {
  // Liên kết lọc theo tên chương trình phải giữ tên gốc.
  const programs = site.home.programs.map((item) => ({ ...item, link: item.link || programLink(item.name) }));
  const source = { ...site, home: { ...site.home, programs } };
  return Object.fromEntries(
    Object.entries(source).map(([page, content]) => {
      const texts = { ...defaults, ...saved[translationKey(page)] };
      return [page, mapTexts(content, (text) => texts[text] || text)];
    }),
  );
}

export const programLink = (name) => `/khoa-hoc?nhom=${encodeURIComponent(name)}`;
