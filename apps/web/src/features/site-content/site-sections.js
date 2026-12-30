// Mô tả biểu mẫu của từng trang Landing. type mặc định là text; giới hạn khớp với Backend.
const text = (name, label, extra) => ({ name, label, maxLength: 200, ...extra });
const required = (name, label, extra) => text(name, label, { required: true, ...extra });
const area = (name, label, extra) => ({ name, label, type: 'textarea', rows: 3, maxLength: 2000, ...extra });
const image = (name, label, hint, isOptional = false) => ({ name, label, type: 'image', hint, isOptional });
const lines = (name, label, max, hint) => ({ name, label, type: 'lines', max, hint });
const list = (name, label, itemLabel, max, fields) => ({ name, label, type: 'list', itemLabel, max, fields });
const icon = { name: 'icon', label: 'Biểu tượng', type: 'icon' };
const iconCard = [icon, required('title', 'Tiêu đề'), area('text', 'Nội dung')];

const WIDE = 'Nên dùng ảnh ngang 16:9';
const BOLD = 'Đặt chữ giữa hai cặp dấu ** để in đậm, ví dụ **MindTech**';
const intro = (extra = []) => ({ title: 'Đầu trang', fields: [...extra, required('title', 'Tiêu đề'), area('lead', 'Lời giới thiệu'), image('image', 'Ảnh', WIDE)] });
const extraBlocks = {
  title: 'Nội dung bổ sung',
  description: 'Thêm khối mới khi trang cần thông tin khác. Các khối hiện theo đúng thứ tự ở đây, gần cuối trang.',
  fields: [
    list('blocks', 'Các khối nội dung', 'khối nội dung', 20, [
      required('title', 'Tiêu đề'),
      area('text', 'Nội dung', { rows: 5, maxLength: 5000, hint: `Cách một dòng trống để sang đoạn mới. ${BOLD}` }),
      image('image', 'Ảnh', WIDE, true),
      text('link', 'Liên kết của nút Xem thêm', { maxLength: 1000, isLink: true, hint: 'Để trống nếu không cần nút' }),
    ]),
  ],
};
const cta = (description) => ({ title: 'Khung mời đăng ký học thử', description, fields: [required('ctaTitle', 'Tiêu đề'), area('ctaText', 'Nội dung')] });

export const SITE_SECTIONS = [
  {
    key: 'general',
    label: 'Thông tin chung',
    path: '',
    groups: [
      {
        title: 'Liên hệ',
        description: 'Hiện ở cuối mọi trang và trang Liên hệ.',
        fields: [
          required('phone', 'Điện thoại/Zalo', { maxLength: 20 }),
          required('email', 'Email', { maxLength: 254 }),
          required('address', 'Địa chỉ chính'),
          lines('hours', 'Giờ làm việc', 7, 'Mỗi dòng là một khung giờ'),
          required('mapUrl', 'Liên kết bản đồ', { maxLength: 1000, isLink: true }),
          required('facebook', 'Trang Facebook', { maxLength: 1000, isLink: true }),
        ],
      },
      {
        title: 'Cơ sở khác',
        description: 'Thêm khi trung tâm có nhiều địa chỉ. Hiện dưới địa chỉ chính.',
        fields: [
          list('branches', 'Các cơ sở', 'cơ sở', 20, [
            required('name', 'Tên cơ sở'),
            required('address', 'Địa chỉ'),
            text('phone', 'Điện thoại', { maxLength: 20 }),
            text('mapUrl', 'Liên kết bản đồ', { maxLength: 1000, isLink: true }),
          ]),
        ],
      },
      {
        title: 'Thông tin bổ sung',
        description: 'Ví dụ số điện thoại thứ hai, Zalo, YouTube, mã số thuế. Hiện ở cuối mọi trang và trang Liên hệ. Liên kết Facebook, Messenger, Zalo, YouTube, TikTok, Instagram tự vào nhóm Mạng xã hội ở cuối trang.',
        fields: [list('extras', 'Các thông tin', 'thông tin', 20, [icon, required('title', 'Tên thông tin'), area('text', 'Nội dung', { rows: 2 }), text('link', 'Liên kết', { maxLength: 1000, isLink: true })])],
      },
      {
        title: 'Thương hiệu',
        fields: [
          image('logo', 'Logo', 'Nên dùng ảnh ngang nền trong suốt. Chỉ đổi logo của trang giới thiệu'),
          area('slogan', 'Giới thiệu ngắn ở cuối trang'),
          area('description', 'Mô tả khi tìm trên Google hoặc chia sẻ liên kết'),
        ],
      },
      cta('Hiện ở cuối các trang Trang chủ, Giới thiệu, Khóa học. Lộ trình và Hoạt động có nội dung riêng.'),
    ],
  },
  {
    key: 'home',
    label: 'Trang chủ',
    path: '',
    groups: [
      {
        title: 'Đầu trang',
        fields: [required('title', 'Tiêu đề'), text('highlight', 'Dòng tiêu đề nổi bật', { hint: 'Hiện màu xanh, có gạch vàng bên dưới' }), area('lead', 'Lời giới thiệu'), image('image', 'Ảnh lớn', WIDE)],
      },
      { title: 'Điểm mạnh', fields: [list('strengths', 'Điểm mạnh', 'điểm mạnh', 8, [icon, required('title', 'Tên')])] },
      {
        title: 'Vì sao chọn MindTech',
        fields: [
          required('concernsTitle', 'Tiêu đề'),
          area('concernsLead', 'Lời dẫn', { rows: 2 }),
          list('concerns', 'Các lý do', 'lý do', 12, [icon, required('title', 'Tiêu đề'), area('text', 'Băn khoăn của phụ huynh'), area('answer', 'MindTech giúp thế nào')]),
        ],
      },
      {
        title: 'Chương trình học',
        description: 'Tên trùng với chương trình ở trang Khóa học thì bấm vào sẽ lọc đúng các khóa của chương trình đó.',
        fields: [
          required('programsTitle', 'Tiêu đề'),
          area('programsLead', 'Lời dẫn', { rows: 2 }),
          list('programs', 'Các chương trình', 'chương trình', 12, [required('name', 'Tên chương trình'), text('tagline', 'Dòng phụ'), area('text', 'Mô tả'), image('image', 'Ảnh', WIDE)]),
        ],
      },
      { title: 'Khóa học nổi bật', description: 'Chọn khóa muốn giới thiệu và xếp thứ tự hiện trên trang.', fields: [required('coursesTitle', 'Tiêu đề'), { name: 'featured', label: 'Các khóa nổi bật', type: 'courses', max: 12 }] },
      { title: 'Cách học trên hệ thống', fields: [required('learningTitle', 'Tiêu đề'), area('learningLead', 'Lời dẫn', { rows: 2 }), list('learning', 'Các bước', 'bước', 12, iconCard)] },
      extraBlocks,
    ],
  },
  {
    key: 'about',
    label: 'Giới thiệu',
    path: 'gioi-thieu',
    groups: [
      intro(),
      {
        title: 'Câu chuyện thành lập',
        fields: [
          required('storyTitle', 'Tiêu đề'),
          area('storyLead', 'Lời dẫn', { rows: 2 }),
          area('story', 'Câu chuyện', { rows: 14, maxLength: 20000, hint: `Cách một dòng trống để sang đoạn mới. ${BOLD}` }),
          area('quote', 'Câu trích nổi bật'),
        ],
      },
      { title: 'Giá trị', fields: [required('valuesTitle', 'Tiêu đề'), list('values', 'Các giá trị', 'giá trị', 12, [icon, required('title', 'Tên')])] },
      extraBlocks,
    ],
  },
  { key: 'courses', label: 'Khóa học', path: 'khoa-hoc', groups: [intro(), extraBlocks] },
  {
    key: 'path',
    label: 'Lộ trình',
    path: 'lo-trinh',
    groups: [
      intro([text('eyebrow', 'Nhãn nhỏ phía trên tiêu đề')]),
      {
        title: 'Nhánh nền tảng',
        fields: [required('foundationTitle', 'Tiêu đề'), area('foundationLead', 'Lời dẫn', { rows: 2 }), area('foundationNote', 'Ghi chú nổi bật', { rows: 2, hint: BOLD }), list('skills', 'Các kỹ năng', 'kỹ năng', 12, iconCard)],
      },
      {
        title: 'Nhánh chuyên sâu',
        fields: [
          required('tracksTitle', 'Tiêu đề'),
          area('tracksLead', 'Lời dẫn', { rows: 2 }),
          list('tracks', 'Các nhánh', 'nhánh', 12, [required('name', 'Tên nhánh'), lines('courses', 'Các khóa', 20, 'Mỗi dòng là một khóa'), area('text', 'Mô tả'), image('image', 'Ảnh', WIDE)]),
        ],
      },
      {
        title: 'Lộ trình gợi ý',
        fields: [
          required('suggestionsTitle', 'Tiêu đề'),
          area('suggestionsLead', 'Lời dẫn', { rows: 2 }),
          list('suggestions', 'Các gợi ý', 'gợi ý', 12, [required('title', 'Tiêu đề'), required('base', 'Khóa nền tảng'), lines('options', 'Khóa chuyên sâu', 20, 'Mỗi dòng là một khóa'), area('text', 'Mô tả')]),
        ],
      },
      { title: 'Vì sao lộ trình quan trọng', fields: [required('reasonsTitle', 'Tiêu đề'), list('reasons', 'Các lý do', 'lý do', 12, iconCard)] },
      extraBlocks,
      cta('Hiện ở cuối trang Lộ trình.'),
    ],
  },
  {
    key: 'activities',
    label: 'Hoạt động',
    path: 'hoat-dong',
    groups: [
      intro(),
      {
        title: 'Sự kiện',
        fields: [
          required('eventsTitle', 'Tiêu đề'),
          area('eventsLead', 'Lời dẫn', { rows: 2 }),
          list('events', 'Danh sách sự kiện', 'sự kiện', 50, [required('title', 'Tên sự kiện'), required('date', 'Thời gian', { hint: 'Ví dụ 18/07/2026 hoặc 03/08/2026 (dự kiến)' }), area('text', 'Mô tả'), image('image', 'Ảnh', WIDE)]),
        ],
      },
      extraBlocks,
      cta('Hiện ở cuối trang Hoạt động.'),
    ],
  },
  { key: 'contact', label: 'Liên hệ', path: 'lien-he', groups: [{ title: 'Đầu trang', description: 'Số điện thoại, email, địa chỉ nằm ở tab Thông tin chung.', fields: [required('title', 'Tiêu đề'), area('lead', 'Lời giới thiệu')] }, extraBlocks] },
];

export const fieldsOf = ({ groups }) => groups.flatMap(({ fields }) => fields);
