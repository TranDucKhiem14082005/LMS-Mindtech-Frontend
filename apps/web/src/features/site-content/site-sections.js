// Mô tả biểu mẫu của từng trang Landing. type mặc định là text; giới hạn khớp với Backend.
const text = (name, label, extra) => ({ name, label, maxLength: 200, ...extra });
const required = (name, label, extra) => text(name, label, { required: true, ...extra });
const area = (name, label, extra) => ({ name, label, type: 'textarea', rows: 3, maxLength: 2000, ...extra });
const image = (name, label, hint, isOptional = true) => ({ name, label, type: 'image', hint, isOptional });
const lines = (name, label, max, hint) => ({ name, label, type: 'lines', max, hint });
const list = (name, label, itemLabel, max, fields, extra) => ({ name, label, type: 'list', itemLabel, max, fields, ...extra });
const checkbox = (name, label, hint) => ({ name, label, type: 'checkbox', hint });
const link = (name, label, extra) => ({ name, label, type: 'link', maxLength: 1000, ...extra });
const externalLink = (name, label, extra) => text(name, label, { maxLength: 1000, format: 'external', ...extra });
const phone = (label, extra) => text('phone', label, { maxLength: 21, format: 'phone', ...extra });
const icon = { name: 'icon', label: 'Biểu tượng', type: 'icon' };
const iconCard = [icon, required('title', 'Tiêu đề'), area('text', 'Nội dung')];

const WIDE = 'Nên dùng ảnh ngang 16:9';
const BOLD = 'Đặt chữ giữa hai cặp dấu ** để in đậm, ví dụ **MindTech**';
const EMPTY = 'Để trống là ẩn';

const links = (name, label, itemLabel, max, extra) => list(name, label, itemLabel, max, [required('label', 'Chữ hiển thị'), link('link', 'Bấm vào sẽ mở', { required: true })], extra);
const buttons = (name = 'buttons', max = 4) => links(name, 'Các nút', 'nút', max, { hint: 'Nút đầu tiên là nút nổi bật màu vàng. Đổi thứ tự để chọn nút nổi bật.', firstNote: 'Nút nổi bật, màu vàng' });

const SECTION_LABELS = {
  strengths: 'Điểm mạnh',
  concerns: 'Vì sao chọn MindTech',
  programs: 'Chương trình học',
  courses: 'Khóa học nổi bật',
  learning: 'Cách học trên hệ thống',
  story: 'Câu chuyện thành lập',
  values: 'Giá trị',
  list: 'Danh sách khóa học',
  foundation: 'Nhánh nền tảng',
  tracks: 'Nhánh chuyên sâu',
  suggestions: 'Lộ trình gợi ý',
  reasons: 'Vì sao lộ trình quan trọng',
  events: 'Sự kiện',
  contact: 'Thông tin liên hệ và đăng ký học thử',
  blocks: 'Nội dung bổ sung',
  cta: 'Khung mời đăng ký học thử',
};

// id của nhóm trùng với khóa của khối thì nhóm đó là nơi sửa nội dung của khối.
const block = (id, fields, description) => ({ id, title: SECTION_LABELS[id], description, fields });
const layoutOf = (hints = {}) => ({
  id: 'sections',
  title: 'Bố cục trang',
  description: 'Bỏ dấu ở ô Hiện để ẩn một khối. Kéo thả hoặc bấm mũi tên để đổi thứ tự. Đầu trang luôn nằm trên cùng.',
  fields: [{ name: 'sections', label: 'Các khối của trang', type: 'sections', labels: SECTION_LABELS, hints }],
});
const SHARED_CTA = { cta: 'Sửa nội dung ở tab Thông tin chung' };
const intro = (extra = []) => ({ id: 'intro', title: 'Đầu trang', fields: [...extra, required('title', 'Tiêu đề'), area('lead', 'Lời giới thiệu'), image('image', 'Ảnh', WIDE), buttons()] });
const extraBlocks = block(
  'blocks',
  [
    list('blocks', 'Các khối nội dung', 'khối nội dung', 20, [
      required('title', 'Tiêu đề'),
      area('text', 'Nội dung', { rows: 5, maxLength: 5000, hint: `Cách một dòng trống để sang đoạn mới. ${BOLD}` }),
      image('image', 'Ảnh', WIDE),
      text('linkLabel', 'Chữ trên nút', { initial: 'Xem thêm' }),
      link('link', 'Bấm nút sẽ mở', { emptyLabel: 'Không dùng nút' }),
    ]),
  ],
  'Thêm khối mới khi trang cần thông tin khác. Vị trí trên trang chọn ở Bố cục trang.',
);
const cta = (description) =>
  block('cta', [required('ctaTitle', 'Tiêu đề'), area('ctaText', 'Nội dung'), text('ctaButton', 'Chữ trên nút', { hint: 'Để trống nếu không cần nút' }), link('ctaLink', 'Bấm nút sẽ mở', { emptyLabel: 'Không dùng nút' })], description);
const labels = (id, title, fields, description) => ({ id, title, description, isGrid: true, fields });
const seo = () => ({
  id: 'seo',
  title: 'Khi tìm trên Google',
  description: 'Hiện ở kết quả tìm kiếm, tab trình duyệt và khi chia sẻ liên kết. Không hiện trên trang.',
  fields: [text('seoTitle', 'Tiêu đề trên Google', { hint: 'Để trống thì dùng tên website' }), area('seoText', 'Mô tả trên Google', { hint: 'Để trống thì dùng mô tả ở tab Thông tin chung' })],
});

export const SITE_SECTIONS = [
  {
    key: 'general',
    label: 'Thông tin chung',
    path: '',
    groups: [
      {
        id: 'contact',
        title: 'Liên hệ',
        description: 'Hiện ở cuối mọi trang và trang Liên hệ. Để trống mục nào thì mục đó được ẩn.',
        fields: [
          phone('Điện thoại/Zalo', { hint: EMPTY }),
          text('email', 'Email', { maxLength: 254, format: 'email', hint: EMPTY }),
          text('address', 'Địa chỉ chính', { hint: EMPTY }),
          externalLink('mapUrl', 'Liên kết bản đồ', { hint: EMPTY }),
          lines('hours', 'Giờ làm việc', 7, 'Mỗi dòng là một khung giờ. Để trống là ẩn'),
          externalLink('facebook', 'Trang Facebook', { hint: EMPTY }),
          text('facebookName', 'Tên trang Facebook', { hint: 'Chữ hiện cạnh biểu tượng Facebook ở cuối trang' }),
        ],
      },
      {
        id: 'branches',
        title: 'Cơ sở khác',
        description: 'Thêm khi trung tâm có nhiều địa chỉ. Hiện dưới địa chỉ chính.',
        fields: [list('branches', 'Các cơ sở', 'cơ sở', 20, [required('name', 'Tên cơ sở'), required('address', 'Địa chỉ'), phone('Điện thoại'), externalLink('mapUrl', 'Liên kết bản đồ')])],
      },
      {
        id: 'extras',
        title: 'Thông tin bổ sung',
        description: 'Ví dụ số điện thoại thứ hai, Zalo, YouTube, mã số thuế. Hiện ở cuối mọi trang và trang Liên hệ. Liên kết Facebook, Messenger, Zalo, YouTube, TikTok, Instagram tự vào nhóm Mạng xã hội ở cuối trang.',
        fields: [list('extras', 'Các thông tin', 'thông tin', 20, [icon, required('title', 'Tên thông tin'), area('text', 'Nội dung', { rows: 2 }), externalLink('link', 'Liên kết')])],
      },
      {
        id: 'brand',
        title: 'Thương hiệu',
        fields: [
          image('logo', 'Logo', 'Nên dùng ảnh ngang nền trong suốt. Chỉ đổi logo của trang giới thiệu', false),
          required('siteName', 'Tên website', { hint: 'Hiện trên tab trình duyệt và kết quả Google' }),
          area('slogan', 'Giới thiệu ngắn ở cuối trang'),
          area('description', 'Mô tả khi tìm trên Google hoặc chia sẻ liên kết'),
        ],
      },
      cta('Dùng chung cho Trang chủ, Giới thiệu, Khóa học. Lộ trình và Hoạt động có nội dung riêng.'),
    ],
  },
  {
    key: 'layout',
    label: 'Đầu và cuối trang',
    path: '',
    groups: [
      { id: 'menu', title: 'Menu đầu trang', description: 'Hiện trên đầu mọi trang. Nên giữ tên ngắn, tối đa 6 mục để vừa một hàng.', fields: [links('menu', 'Các mục menu', 'mục menu', 10)] },
      { id: 'buttons', title: 'Nút góc phải', description: 'Nằm cạnh menu ở mọi trang.', fields: [buttons('buttons', 3)] },
      {
        id: 'footer',
        title: 'Cuối trang',
        description: 'Địa chỉ, điện thoại, mạng xã hội và giới thiệu ngắn sửa ở tab Thông tin chung.',
        fields: [
          text('footerTitle', 'Tiêu đề cột liên kết'),
          links('footerLinks', 'Các liên kết cuối trang', 'liên kết', 12),
          text('contactTitle', 'Tiêu đề cột liên hệ'),
          text('socialTitle', 'Tiêu đề cột mạng xã hội'),
          area('copyright', 'Dòng bản quyền', { rows: 2, hint: `Hiện dưới cùng của mọi trang. ${EMPTY}` }),
        ],
      },
    ],
  },
  {
    key: 'home',
    label: 'Trang chủ',
    path: '',
    groups: [
      layoutOf(SHARED_CTA),
      {
        id: 'intro',
        title: 'Đầu trang',
        fields: [required('title', 'Tiêu đề'), text('highlight', 'Dòng tiêu đề nổi bật', { hint: 'Hiện màu xanh, có gạch vàng bên dưới' }), area('lead', 'Lời giới thiệu'), image('image', 'Ảnh lớn', WIDE), buttons()],
      },
      block('strengths', [list('strengths', 'Điểm mạnh', 'điểm mạnh', 8, [icon, required('title', 'Tên')])]),
      block('concerns', [
        required('concernsTitle', 'Tiêu đề'),
        area('concernsLead', 'Lời dẫn', { rows: 2 }),
        list('concerns', 'Các lý do', 'lý do', 12, [icon, required('title', 'Tiêu đề'), area('text', 'Băn khoăn của phụ huynh'), area('answer', 'MindTech giúp thế nào')]),
      ]),
      block('programs', [
        required('programsTitle', 'Tiêu đề'),
        area('programsLead', 'Lời dẫn', { rows: 2 }),
        list('programs', 'Các chương trình', 'chương trình', 12, [
          required('name', 'Tên chương trình'),
          text('tagline', 'Dòng phụ'),
          area('text', 'Mô tả'),
          image('image', 'Ảnh', WIDE),
          link('link', 'Bấm vào sẽ mở', { emptyLabel: 'Trang Khóa học, lọc theo tên', hint: 'Lọc đúng khi tên trùng với chương trình ở trang Khóa học' }),
        ]),
      ]),
      block(
        'courses',
        [required('coursesTitle', 'Tiêu đề'), { name: 'featured', label: 'Các khóa nổi bật', type: 'courses', max: 12 }, text('coursesButton', 'Nút xem tất cả khóa học', { hint: 'Để trống nếu không cần nút' })],
        'Chọn khóa muốn giới thiệu và xếp thứ tự hiện trên trang.',
      ),
      block('learning', [required('learningTitle', 'Tiêu đề'), area('learningLead', 'Lời dẫn', { rows: 2 }), list('learning', 'Các bước', 'bước', 12, iconCard), buttons('learningButtons')]),
      extraBlocks,
      seo(),
    ],
  },
  {
    key: 'about',
    label: 'Giới thiệu',
    path: 'gioi-thieu',
    groups: [
      layoutOf(SHARED_CTA),
      intro(),
      block('story', [
        required('storyTitle', 'Tiêu đề'),
        area('storyLead', 'Lời dẫn', { rows: 2 }),
        area('story', 'Câu chuyện', { rows: 14, maxLength: 20000, hint: `Cách một dòng trống để sang đoạn mới. ${BOLD}` }),
        area('quote', 'Câu trích nổi bật'),
      ]),
      block('values', [required('valuesTitle', 'Tiêu đề'), list('values', 'Các giá trị', 'giá trị', 12, [icon, required('title', 'Tên')])]),
      extraBlocks,
      seo(),
    ],
  },
  {
    key: 'courses',
    label: 'Khóa học',
    path: 'khoa-hoc',
    groups: [
      layoutOf({ ...SHARED_CTA, list: 'Thêm, sửa, ẩn từng khóa ở phần Vị trí và nội dung khóa học' }),
      intro(),
      extraBlocks,
      labels('list-labels', 'Nhãn ở danh sách khóa học', [
        required('searchLabel', 'Nhãn ô tìm kiếm'),
        required('searchButton', 'Nút tìm kiếm'),
        required('allLabel', 'Nút bỏ lọc'),
        text('moreLabel', 'Nút trên thẻ khóa học', { hint: EMPTY }),
        required('emptyTitle', 'Tiêu đề khi chưa có khóa học'),
        area('emptyText', 'Lời nhắn khi chưa có khóa học', { rows: 2 }),
        required('notFoundTitle', 'Tiêu đề khi tìm không thấy khóa học'),
        area('notFoundText', 'Lời nhắn khi tìm không thấy khóa học', { rows: 2 }),
      ]),
      labels('detail-labels', 'Nhãn ở trang chi tiết khóa học', [
        text('trialLabel', 'Nút đăng ký học thử', { hint: EMPTY }),
        text('loginLabel', 'Nút đăng nhập', { hint: EMPTY }),
        required('audienceLabel', 'Nhãn đối tượng'),
        required('durationLabel', 'Nhãn thời lượng'),
        required('objectivesLabel', 'Nhãn mục tiêu'),
        required('prerequisitesLabel', 'Nhãn yêu cầu đầu vào'),
        required('overviewLabel', 'Nhãn nội dung tổng quan'),
        required('outcomesTitle', 'Tiêu đề phần chuẩn đầu ra'),
        area('outcomesLead', 'Lời dẫn phần chuẩn đầu ra', { rows: 2 }),
        required('modulesTitle', 'Tiêu đề phần nhóm buổi'),
        area('modulesLead', 'Lời dẫn phần nhóm buổi', { rows: 2 }),
        required('outputLabel', 'Nhãn đầu ra của nhóm buổi'),
        required('afterTitle', 'Tiêu đề phần sau khóa học'),
        required('foundationLabel', 'Nhãn nền tảng chính'),
        required('nextLabel', 'Nhãn gợi ý học tiếp'),
      ], 'Áp dụng cho trang chi tiết của mọi khóa học.'),
      seo(),
    ],
  },
  {
    key: 'path',
    label: 'Lộ trình',
    path: 'lo-trinh',
    groups: [
      layoutOf(),
      intro([text('eyebrow', 'Nhãn nhỏ phía trên tiêu đề')]),
      block('foundation', [
        required('foundationTitle', 'Tiêu đề'),
        area('foundationLead', 'Lời dẫn', { rows: 2 }),
        area('foundationNote', 'Ghi chú nổi bật', { rows: 2, hint: BOLD }),
        list('grades', 'Các cấp lớp', 'cấp lớp', 12, [required('label', 'Cấp lớp', { hint: 'Ví dụ Lớp 4' }), required('title', 'Tên khóa', { hint: 'Ví dụ DF4' }), link('link', 'Bấm vào sẽ mở')]),
        list('skills', 'Các kỹ năng', 'kỹ năng', 12, iconCard),
      ]),
      block('tracks', [
        required('tracksTitle', 'Tiêu đề'),
        area('tracksLead', 'Lời dẫn', { rows: 2 }),
        list('tracks', 'Các nhánh', 'nhánh', 12, [required('name', 'Tên nhánh'), lines('courses', 'Các khóa', 20, 'Mỗi dòng là một khóa'), area('text', 'Mô tả'), image('image', 'Ảnh', WIDE)]),
      ]),
      block('suggestions', [
        required('suggestionsTitle', 'Tiêu đề'),
        area('suggestionsLead', 'Lời dẫn', { rows: 2 }),
        list('suggestions', 'Các gợi ý', 'gợi ý', 12, [required('title', 'Tiêu đề'), required('base', 'Khóa nền tảng'), lines('options', 'Khóa chuyên sâu', 20, 'Mỗi dòng là một khóa'), area('text', 'Mô tả')]),
      ]),
      block('reasons', [required('reasonsTitle', 'Tiêu đề'), list('reasons', 'Các lý do', 'lý do', 12, iconCard)]),
      extraBlocks,
      cta('Chỉ dùng cho trang Lộ trình.'),
      seo(),
    ],
  },
  {
    key: 'activities',
    label: 'Hoạt động',
    path: 'hoat-dong',
    groups: [
      layoutOf(),
      intro(),
      block('events', [
        required('eventsTitle', 'Tiêu đề'),
        area('eventsLead', 'Lời dẫn', { rows: 2 }),
        list('events', 'Danh sách sự kiện', 'sự kiện', 50, [required('title', 'Tên sự kiện'), required('date', 'Thời gian', { hint: 'Ví dụ 18/07/2026 hoặc 03/08/2026 (dự kiến)' }), area('text', 'Mô tả'), image('image', 'Ảnh', WIDE)], {
          emptyNote: 'Chưa có sự kiện nào, trang sẽ hiện lời nhắn ở phần Khi chưa có sự kiện.',
        }),
      ]),
      extraBlocks,
      cta('Chỉ dùng cho trang Hoạt động.'),
      labels('empty-labels', 'Khi chưa có sự kiện', [required('emptyTitle', 'Tiêu đề khi chưa có sự kiện'), area('emptyText', 'Lời nhắn khi chưa có sự kiện', { rows: 2 })]),
      seo(),
    ],
  },
  {
    key: 'contact',
    label: 'Liên hệ',
    path: 'lien-he',
    groups: [
      layoutOf(),
      { id: 'intro', title: 'Đầu trang', description: 'Số điện thoại, email, địa chỉ nằm ở tab Thông tin chung.', fields: [required('title', 'Tiêu đề'), area('lead', 'Lời giới thiệu')] },
      {
        id: 'contact',
        title: 'Biểu mẫu đăng ký học thử',
        description: 'Họ tên phụ huynh, số điện thoại và họ tên học sinh luôn có trong biểu mẫu.',
        fields: [
          required('formTitle', 'Tiêu đề biểu mẫu'),
          checkbox('hasEmail', 'Có ô Email'),
          checkbox('hasMessage', 'Có ô Lời nhắn'),
          required('doneTitle', 'Tiêu đề sau khi gửi'),
          area('doneText', 'Lời cảm ơn sau khi gửi'),
        ],
      },
      extraBlocks,
      labels('form-labels', 'Nhãn trong biểu mẫu', [
        required('formParent', 'Nhãn ô họ tên phụ huynh'),
        required('formPhone', 'Nhãn ô số điện thoại'),
        required('formStudent', 'Nhãn ô họ tên học sinh'),
        required('formEmail', 'Nhãn ô email'),
        required('formMessage', 'Nhãn ô lời nhắn'),
        text('formPlaceholder', 'Gợi ý trong ô lời nhắn'),
        required('submitLabel', 'Nút gửi'),
        required('againLabel', 'Nút gửi đăng ký khác'),
      ]),
      labels('info-labels', 'Nhãn thông tin liên hệ', [
        required('infoTitle', 'Tiêu đề phần thông tin'),
        required('phoneLabel', 'Nhãn điện thoại'),
        required('emailLabel', 'Nhãn email'),
        required('hoursLabel', 'Nhãn giờ làm việc'),
        required('addressLabel', 'Nhãn địa chỉ'),
        required('mapLabel', 'Chữ của liên kết bản đồ'),
      ]),
      seo(),
    ],
  },
];

export const fieldsOf = ({ groups }) => groups.flatMap(({ fields }) => fields);
export const partIdOf = (groupId) => `site-${groupId}`;
