import { t } from '../../i18n/i18n.js';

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
const icon = { name: 'icon', label: t('Biểu tượng'), type: 'icon' };
const iconCard = [icon, required('title', t('Tiêu đề')), area('text', t('Nội dung'))];

const WIDE = t('Nên dùng ảnh ngang 16:9');
const BOLD = t('Đặt chữ giữa hai cặp dấu ** để in đậm, ví dụ **MindTech**');
const EMPTY = t('Để trống là ẩn');

const links = (name, label, itemLabel, max, extra) => list(name, label, itemLabel, max, [required('label', t('Chữ hiển thị')), link('link', t('Bấm vào sẽ mở'), { required: true })], extra);
const buttons = (name = 'buttons', max = 4) => links(name, t('Các nút'), t('nút'), max, { hint: t('Nút đầu tiên là nút nổi bật màu vàng. Đổi thứ tự để chọn nút nổi bật.'), firstNote: t('Nút nổi bật, màu vàng') });

const SECTION_LABELS = {
  strengths: t('Điểm mạnh'),
  concerns: t('Vì sao chọn MindTech'),
  programs: t('Chương trình học'),
  courses: t('Khóa học nổi bật'),
  learning: t('Cách học trên hệ thống'),
  story: t('Câu chuyện thành lập'),
  values: t('Giá trị'),
  list: t('Danh sách khóa học'),
  foundation: t('Nhánh nền tảng'),
  tracks: t('Nhánh chuyên sâu'),
  suggestions: t('Lộ trình gợi ý'),
  reasons: t('Vì sao lộ trình quan trọng'),
  events: t('Sự kiện'),
  contact: t('Thông tin liên hệ và đăng ký học thử'),
  blocks: t('Nội dung bổ sung'),
  cta: t('Khung mời đăng ký học thử'),
};

// id của nhóm trùng với khóa của khối thì nhóm đó là nơi sửa nội dung của khối.
const block = (id, fields, description) => ({ id, title: SECTION_LABELS[id], description, fields });
const layoutOf = (hints = {}) => ({
  id: 'sections',
  title: t('Bố cục trang'),
  description: t('Bỏ dấu ở ô Hiện để ẩn một khối. Kéo thả hoặc bấm mũi tên để đổi thứ tự. Đầu trang luôn nằm trên cùng.'),
  fields: [{ name: 'sections', label: t('Các khối của trang'), type: 'sections', labels: SECTION_LABELS, hints }],
});
const SHARED_CTA = { cta: t('Sửa nội dung ở tab Thông tin chung') };
const intro = (extra = []) => ({ id: 'intro', title: t('Đầu trang'), fields: [...extra, required('title', t('Tiêu đề')), area('lead', t('Lời giới thiệu')), image('image', t('Ảnh'), WIDE), buttons()] });
const extraBlocks = block(
  'blocks',
  [
    list('blocks', t('Các khối nội dung'), t('khối nội dung'), 20, [
      required('title', t('Tiêu đề')),
      area('text', t('Nội dung'), { rows: 5, maxLength: 5000, hint: t('Cách một dòng trống để sang đoạn mới. {BOLD}', { BOLD }) }),
      image('image', t('Ảnh'), WIDE),
      text('linkLabel', t('Chữ trên nút'), { initial: t('Xem thêm') }),
      link('link', t('Bấm nút sẽ mở'), { emptyLabel: t('Không dùng nút') }),
    ]),
  ],
  t('Thêm khối mới khi trang cần thông tin khác. Vị trí trên trang chọn ở Bố cục trang.'),
);
const cta = (description) =>
  block('cta', [required('ctaTitle', t('Tiêu đề')), area('ctaText', t('Nội dung')), text('ctaButton', t('Chữ trên nút'), { hint: t('Để trống nếu không cần nút') }), link('ctaLink', t('Bấm nút sẽ mở'), { emptyLabel: t('Không dùng nút') })], description);
const labels = (id, title, fields, description) => ({ id, title, description, isGrid: true, fields });
const seo = () => ({
  id: 'seo',
  title: t('Khi tìm trên Google'),
  description: t('Hiện ở kết quả tìm kiếm, tab trình duyệt và khi chia sẻ liên kết. Không hiện trên trang.'),
  fields: [text('seoTitle', t('Tiêu đề trên Google'), { hint: t('Để trống thì dùng tên website') }), area('seoText', t('Mô tả trên Google'), { hint: t('Để trống thì dùng mô tả ở tab Thông tin chung') })],
});

export const SITE_SECTIONS = [
  {
    key: 'general',
    label: t('Thông tin chung'),
    path: '',
    groups: [
      {
        id: 'contact',
        title: t('Liên hệ'),
        description: t('Hiện ở cuối mọi trang và trang Liên hệ. Để trống mục nào thì mục đó được ẩn.'),
        fields: [
          phone(t('Điện thoại/Zalo'), { hint: EMPTY }),
          text('email', 'Email', { maxLength: 254, format: 'email', hint: EMPTY }),
          text('address', t('Địa chỉ chính'), { hint: EMPTY }),
          externalLink('mapUrl', t('Liên kết bản đồ'), { hint: EMPTY }),
          lines('hours', t('Giờ làm việc'), 7, t('Mỗi dòng là một khung giờ. Để trống là ẩn')),
          externalLink('facebook', 'Trang Facebook', { hint: EMPTY }),
        ],
      },
      {
        id: 'branches',
        title: t('Cơ sở khác'),
        description: t('Thêm khi trung tâm có nhiều địa chỉ. Hiện dưới địa chỉ chính.'),
        fields: [list('branches', t('Các cơ sở'), t('cơ sở'), 20, [required('name', t('Tên cơ sở')), required('address', t('Địa chỉ')), phone(t('Điện thoại')), externalLink('mapUrl', t('Liên kết bản đồ'))])],
      },
      {
        id: 'extras',
        title: t('Thông tin bổ sung'),
        description: t('Ví dụ số điện thoại thứ hai, Zalo, YouTube, mã số thuế. Hiện ở cuối mọi trang và trang Liên hệ. Liên kết Facebook, Messenger, Zalo, YouTube, TikTok, Instagram tự thành biểu tượng mạng xã hội ở cuối trang.'),
        fields: [list('extras', t('Các thông tin'), t('thông tin'), 20, [icon, required('title', t('Tên thông tin')), area('text', t('Nội dung'), { rows: 2 }), externalLink('link', t('Liên kết'))])],
      },
      {
        id: 'brand',
        title: t('Thương hiệu'),
        fields: [
          image('logo', 'Logo', t('Nên dùng ảnh ngang nền trong suốt. Chỉ đổi logo của trang giới thiệu'), false),
          required('siteName', t('Tên website'), { hint: t('Hiện trên tab trình duyệt và kết quả Google') }),
          area('slogan', t('Giới thiệu ngắn ở cuối trang')),
          area('description', t('Mô tả khi tìm trên Google hoặc chia sẻ liên kết')),
        ],
      },
      cta(t('Dùng chung cho Trang chủ, Giới thiệu, Khóa học. Lộ trình và Hoạt động có nội dung riêng.')),
    ],
  },
  {
    key: 'layout',
    label: t('Đầu và cuối trang'),
    path: '',
    groups: [
      { id: 'menu', title: t('Menu đầu trang'), description: t('Hiện trên đầu mọi trang. Nên giữ tên ngắn, tối đa 6 mục để vừa một hàng.'), fields: [links('menu', t('Các mục menu'), t('mục menu'), 10)] },
      { id: 'buttons', title: t('Nút góc phải'), description: t('Nằm cạnh menu ở mọi trang.'), fields: [buttons('buttons', 3)] },
      {
        id: 'footer',
        title: t('Cuối trang'),
        description: t('Địa chỉ, điện thoại, mạng xã hội và giới thiệu ngắn sửa ở tab Thông tin chung.'),
        fields: [
          text('contactTitle', t('Tiêu đề cột liên hệ')),
          text('addressTitle', t('Tiêu đề cột địa chỉ')),
          text('socialTitle', t('Tiêu đề phần mạng xã hội')),
          area('copyright', t('Dòng bản quyền'), { rows: 2, hint: t('Hiện dưới cùng của mọi trang. {EMPTY}', { EMPTY }) }),
        ],
      },
    ],
  },
  {
    key: 'home',
    label: t('Trang chủ'),
    path: '',
    groups: [
      layoutOf(SHARED_CTA),
      {
        id: 'intro',
        title: t('Đầu trang'),
        fields: [required('title', t('Tiêu đề')), text('highlight', t('Dòng tiêu đề nổi bật'), { hint: t('Hiện màu xanh, có gạch vàng bên dưới') }), area('lead', t('Lời giới thiệu')), image('image', t('Ảnh lớn'), WIDE), buttons()],
      },
      block('strengths', [list('strengths', t('Điểm mạnh'), t('điểm mạnh'), 8, [icon, required('title', t('Tên'))])]),
      block('concerns', [
        required('concernsTitle', t('Tiêu đề')),
        area('concernsLead', t('Lời dẫn'), { rows: 2 }),
        list('concerns', t('Các lý do'), t('lý do'), 12, [icon, required('title', t('Tiêu đề')), area('text', t('Băn khoăn của phụ huynh')), area('answer', t('MindTech giúp thế nào'))]),
      ]),
      block('programs', [
        required('programsTitle', t('Tiêu đề')),
        area('programsLead', t('Lời dẫn'), { rows: 2 }),
        list('programs', t('Các chương trình'), t('chương trình'), 12, [
          required('name', t('Tên chương trình')),
          text('tagline', t('Dòng phụ')),
          area('text', t('Mô tả')),
          image('image', t('Ảnh'), WIDE),
          link('link', t('Bấm vào sẽ mở'), { emptyLabel: t('Trang Khóa học, lọc theo tên'), hint: t('Lọc đúng khi tên trùng với chương trình ở trang Khóa học') }),
        ]),
      ]),
      block(
        'courses',
        [required('coursesTitle', t('Tiêu đề')), { name: 'featured', label: t('Các khóa nổi bật'), type: 'courses', max: 12 }, text('coursesButton', t('Nút xem tất cả khóa học'), { hint: t('Để trống nếu không cần nút') })],
        t('Chọn khóa muốn giới thiệu và xếp thứ tự hiện trên trang.'),
      ),
      block('learning', [required('learningTitle', t('Tiêu đề')), area('learningLead', t('Lời dẫn'), { rows: 2 }), list('learning', t('Các bước'), t('bước'), 12, iconCard), buttons('learningButtons')]),
      extraBlocks,
      seo(),
    ],
  },
  {
    key: 'about',
    label: t('Giới thiệu'),
    path: 'gioi-thieu',
    groups: [
      layoutOf(SHARED_CTA),
      intro(),
      block('story', [
        required('storyTitle', t('Tiêu đề')),
        area('storyLead', t('Lời dẫn'), { rows: 2 }),
        area('story', t('Câu chuyện'), { rows: 14, maxLength: 20000, hint: t('Cách một dòng trống để sang đoạn mới. {BOLD}', { BOLD }) }),
        area('quote', t('Câu trích nổi bật')),
      ]),
      block('values', [required('valuesTitle', t('Tiêu đề')), list('values', t('Các giá trị'), t('giá trị'), 12, [icon, required('title', t('Tên'))])]),
      extraBlocks,
      seo(),
    ],
  },
  {
    key: 'courses',
    label: t('Khóa học'),
    path: 'khoa-hoc',
    groups: [
      layoutOf({ ...SHARED_CTA, list: t('Thêm, sửa, ẩn từng khóa ở phần Vị trí và nội dung khóa học') }),
      intro(),
      extraBlocks,
      labels('list-labels', t('Nhãn ở danh sách khóa học'), [
        required('searchLabel', t('Nhãn ô tìm kiếm')),
        required('searchButton', t('Nút tìm kiếm')),
        required('allLabel', t('Nút bỏ lọc')),
        text('moreLabel', t('Nút trên thẻ khóa học'), { hint: EMPTY }),
        required('emptyTitle', t('Tiêu đề khi chưa có khóa học')),
        area('emptyText', t('Lời nhắn khi chưa có khóa học'), { rows: 2 }),
        required('notFoundTitle', t('Tiêu đề khi tìm không thấy khóa học')),
        area('notFoundText', t('Lời nhắn khi tìm không thấy khóa học'), { rows: 2 }),
      ]),
      labels('detail-labels', t('Nhãn ở trang chi tiết khóa học'), [
        text('trialLabel', t('Nút đăng ký học thử'), { hint: EMPTY }),
        text('loginLabel', t('Nút đăng nhập'), { hint: EMPTY }),
        required('audienceLabel', t('Nhãn đối tượng')),
        required('durationLabel', t('Nhãn thời lượng')),
        required('objectivesLabel', t('Nhãn mục tiêu')),
        required('prerequisitesLabel', t('Nhãn yêu cầu đầu vào')),
        required('overviewLabel', t('Nhãn nội dung tổng quan')),
        required('outcomesTitle', t('Tiêu đề phần chuẩn đầu ra')),
        area('outcomesLead', t('Lời dẫn phần chuẩn đầu ra'), { rows: 2 }),
        required('modulesTitle', t('Tiêu đề phần nhóm buổi')),
        area('modulesLead', t('Lời dẫn phần nhóm buổi'), { rows: 2 }),
        required('outputLabel', t('Nhãn đầu ra của nhóm buổi')),
        required('afterTitle', t('Tiêu đề phần sau khóa học')),
        required('foundationLabel', t('Nhãn nền tảng chính')),
        required('nextLabel', t('Nhãn gợi ý học tiếp')),
      ], t('Áp dụng cho trang chi tiết của mọi khóa học.')),
      seo(),
    ],
  },
  {
    key: 'path',
    label: t('Lộ trình'),
    path: 'lo-trinh',
    groups: [
      layoutOf(),
      intro([text('eyebrow', t('Nhãn nhỏ phía trên tiêu đề'))]),
      block('foundation', [
        required('foundationTitle', t('Tiêu đề')),
        area('foundationLead', t('Lời dẫn'), { rows: 2 }),
        area('foundationNote', t('Ghi chú nổi bật'), { rows: 2, hint: BOLD }),
        list('grades', t('Các cấp lớp'), t('cấp lớp'), 12, [required('label', t('Cấp lớp'), { hint: t('Ví dụ Lớp 4') }), required('title', t('Tên khóa'), { hint: t('Ví dụ DF4') }), link('link', t('Bấm vào sẽ mở'))]),
        list('skills', t('Các kỹ năng'), t('kỹ năng'), 12, iconCard),
      ]),
      block('tracks', [
        required('tracksTitle', t('Tiêu đề')),
        area('tracksLead', t('Lời dẫn'), { rows: 2 }),
        list('tracks', t('Các nhánh'), t('nhánh'), 12, [required('name', t('Tên nhánh')), lines('courses', t('Các khóa'), 20, t('Mỗi dòng là một khóa')), area('text', t('Mô tả')), image('image', t('Ảnh'), WIDE)]),
      ]),
      block('suggestions', [
        required('suggestionsTitle', t('Tiêu đề')),
        area('suggestionsLead', t('Lời dẫn'), { rows: 2 }),
        list('suggestions', t('Các gợi ý'), t('gợi ý'), 12, [required('title', t('Tiêu đề')), required('base', t('Khóa nền tảng')), lines('options', t('Khóa chuyên sâu'), 20, t('Mỗi dòng là một khóa')), area('text', t('Mô tả'))]),
      ]),
      block('reasons', [required('reasonsTitle', t('Tiêu đề')), list('reasons', t('Các lý do'), t('lý do'), 12, iconCard)]),
      extraBlocks,
      cta(t('Chỉ dùng cho trang Lộ trình.')),
      seo(),
    ],
  },
  {
    key: 'activities',
    label: t('Hoạt động'),
    path: 'hoat-dong',
    groups: [
      layoutOf(),
      intro(),
      block('events', [
        required('eventsTitle', t('Tiêu đề')),
        area('eventsLead', t('Lời dẫn'), { rows: 2 }),
        list('events', t('Danh sách sự kiện'), t('sự kiện'), 50, [required('title', t('Tên sự kiện')), required('date', t('Thời gian'), { hint: t('Ví dụ 18/07/2026 hoặc 03/08/2026 (dự kiến)') }), area('text', t('Mô tả')), image('image', t('Ảnh'), WIDE)], {
          emptyNote: t('Chưa có sự kiện nào, trang sẽ hiện lời nhắn ở phần Khi chưa có sự kiện.'),
        }),
      ]),
      extraBlocks,
      cta(t('Chỉ dùng cho trang Hoạt động.')),
      labels('empty-labels', t('Khi chưa có sự kiện'), [required('emptyTitle', t('Tiêu đề khi chưa có sự kiện')), area('emptyText', t('Lời nhắn khi chưa có sự kiện'), { rows: 2 })]),
      seo(),
    ],
  },
  {
    key: 'contact',
    label: t('Liên hệ'),
    path: 'lien-he',
    groups: [
      layoutOf(),
      { id: 'intro', title: t('Đầu trang'), description: t('Số điện thoại, email, địa chỉ nằm ở tab Thông tin chung.'), fields: [required('title', t('Tiêu đề')), area('lead', t('Lời giới thiệu'))] },
      {
        id: 'contact',
        title: t('Biểu mẫu đăng ký học thử'),
        description: t('Họ tên phụ huynh, số điện thoại và họ tên học sinh luôn có trong biểu mẫu.'),
        fields: [
          required('formTitle', t('Tiêu đề biểu mẫu')),
          checkbox('hasEmail', t('Có ô Email')),
          checkbox('hasMessage', t('Có ô Lời nhắn')),
          required('doneTitle', t('Tiêu đề sau khi gửi')),
          area('doneText', t('Lời cảm ơn sau khi gửi')),
        ],
      },
      extraBlocks,
      labels('form-labels', t('Nhãn trong biểu mẫu'), [
        required('formParent', t('Nhãn ô họ tên phụ huynh')),
        required('formPhone', t('Nhãn ô số điện thoại')),
        required('formStudent', t('Nhãn ô họ tên học sinh')),
        required('formEmail', t('Nhãn ô email')),
        required('formMessage', t('Nhãn ô lời nhắn')),
        text('formPlaceholder', t('Gợi ý trong ô lời nhắn')),
        required('submitLabel', t('Nút gửi')),
        required('againLabel', t('Nút gửi đăng ký khác')),
      ]),
      labels('info-labels', t('Nhãn thông tin liên hệ'), [
        required('infoTitle', t('Tiêu đề phần thông tin')),
        required('phoneLabel', t('Nhãn điện thoại')),
        required('emailLabel', t('Nhãn email')),
        required('hoursLabel', t('Nhãn giờ làm việc')),
        required('addressLabel', t('Nhãn địa chỉ')),
        required('mapLabel', t('Chữ của liên kết bản đồ')),
      ]),
      seo(),
    ],
  },
];

export const fieldsOf = ({ groups }) => groups.flatMap(({ fields }) => fields);
export const partIdOf = (groupId) => `site-${groupId}`;
