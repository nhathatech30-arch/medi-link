// Danh sách khối nội dung sửa được, theo từng trang. Tên trường trùng với model ở
// frontend/src/modules/<module>/models để website ghép thẳng dữ liệu từ API lên nội dung mặc định.
import { f, withTextStyles } from '../services/fields.js';
import { PROVINCES } from '../../partners/models/provinces.js';
import { PAGES } from './pages.js';

const ACCENT_HINT = 'Gõ **chữ cần tô** để tô màu nhấn.';
const VIDEO_HINT = 'MP4 (H.264) hoặc WebM, tối đa 100 MB.';
const YOUTUBE_HINT = 'Dán link YouTube. Chỉ dùng khi không chọn video từ máy.';

const richTitle = (extra) => f.rich('Tiêu đề', { hint: ACCENT_HINT, ...extra });
const cta = (extraFields = {}) =>
  f.group('Nút bấm', {
    label: f.text('Chữ trên nút', { max: 60 }),
    href: f.link('Liên kết', { hint: 'Đường dẫn trong website (ví dụ /ve-medi-link) hoặc https://…' }),
    ...extraFields,
  });
const photo = (label, size, extra) => f.image(label, { hint: `Kích thước gợi ý: ${size}.`, ...extra });
const mediaBlock = () => ({
  title: f.text('Tiêu đề'),
  src: f.video('Video từ máy', { hint: VIDEO_HINT }),
  youtubeId: f.youtube('Hoặc link YouTube', { hint: YOUTUBE_HINT }),
  image: f.image('Ảnh', {
    hint: 'Ảnh hiện trọn, đúng tỉ lệ của ảnh (không bị cắt), tối đa bằng chiều cao màn hình. Hiện khi chưa có video; có video từ máy thì làm ảnh chờ trước khi phát.',
  }),
  placeholder: f.text('Chữ hiện khi chưa có video / ảnh', { max: 40 }),
});
const textOf = (label, withPlaceholder) =>
  f.group(label, {
    label: f.text('Tên ô', { max: 80 }),
    ...(withPlaceholder ? { placeholder: f.text('Chữ gợi ý trong ô', { required: false, max: 120 }) } : {}),
  });

const LINK_HINT = 'Chọn trang có sẵn (bấm vào ô để xem gợi ý) hoặc dán link https://…';
const menuLink = (label) => ({
  label: f.text('Tên hiện trên website', { max: 60 }),
  href: f.link(label, { hint: LINK_HINT }),
  hidden: f.bool('Ẩn mục này'),
});

const RAW_BLOCKS = [
  // ---------------- Header & Footer (toàn website) ----------------
  {
    page: 'layout',
    key: 'brand',
    label: 'Logo & tên thương hiệu',
    note: 'Hiện ở đầu trang và chân trang.',
    fields: {
      logo: f.image('Logo', {
        required: true,
        output: 'url',
        hint: 'Hiện trọn trong khung 65 × 57, không bị kéo giãn. Nên tải PNG nền trong suốt từ 130 × 114 trở lên; ảnh vuông sẽ hiện cao 57.',
      }),
      nameGreen: f.text('Tên – phần màu xanh', { max: 30 }),
      nameGold: f.text('Tên – phần màu vàng', { max: 30, required: false }),
      fullName: f.text('Tên đầy đủ (cho trình đọc màn hình)', { max: 80 }),
    },
  },
  {
    page: 'layout',
    key: 'header',
    label: 'Menu đầu trang (header)',
    note: 'Mục có mục con hiện thành menu thả xuống. Dùng nút ↑ ↓ để sắp xếp. Nhiều mục quá thì menu xuống dòng.',
    fields: {
      nav: f.list(
        'Danh mục trên menu',
        {
          label: f.text('Tên hiện trên menu', { max: 40 }),
          href: f.link('Liên kết', {
            required: false,
            hint: `${LINK_HINT} Mục có mục con thì không cần liên kết.`,
          }),
          hidden: f.bool('Ẩn mục này'),
          children: f.list(
            'Mục con (menu thả xuống)',
            {
              label: f.text('Tên mục con', { max: 60 }),
              description: f.text('Dòng mô tả nhỏ', { max: 120, required: false }),
              href: f.link('Liên kết', { hint: LINK_HINT }),
              hidden: f.bool('Ẩn mục con này'),
            },
            { titleKey: 'label', maxItems: 10 },
          ),
        },
        { titleKey: 'label', maxItems: 8 },
      ),
      cta: f.group('Nút bên phải header', {
        label: f.text('Chữ trên nút', { max: 40 }),
        href: f.link('Liên kết', { hint: LINK_HINT }),
        hidden: f.bool('Ẩn nút'),
      }),
    },
  },
  {
    page: 'layout',
    key: 'footer',
    label: 'Chân trang (footer)',
    fields: {
      tagline: f.textarea('Câu giới thiệu dưới logo', { max: 200 }),
      navTitle: f.text('Tiêu đề cột điều hướng', { max: 40 }),
      links: f.list('Liên kết điều hướng', menuLink('Liên kết'), { titleKey: 'label', maxItems: 15 }),
      legalTitle: f.text('Tiêu đề cột pháp lý (ẩn trên điện thoại)', { max: 40 }),
      legalLinks: f.list('Liên kết pháp lý', menuLink('Liên kết'), { titleKey: 'label', maxItems: 10 }),
      contactTitle: f.text('Tiêu đề phần liên hệ', { max: 40 }),
    },
  },

  // ---------------- Trang chủ ----------------
  {
    page: 'home',
    key: 'hero',
    label: 'Banner',
    fields: {
      title: richTitle(),
      lead: f.text('Câu dẫn'),
      description: f.textarea('Mô tả'),
      image: photo('Ảnh', '1280 × 1360 (ảnh dọc, tỉ lệ 468 : 497; khung tự to nhỏ theo màn hình, tối đa 640 × 680)', { required: true }),
    },
  },
  // section 'video': sửa ở mục "Video" của menu quản trị thay vì trong tab Nội dung của trang.
  { page: 'home', key: 'video', label: 'Video', section: 'video', fields: mediaBlock() },
  {
    page: 'home',
    key: 'pillars',
    label: '3 trụ cột',
    fields: {
      hidden: f.bool('Ẩn cả phần này trên trang chủ'),
      title: richTitle(),
      description: f.textarea('Mô tả'),
      hint: f.text('Dòng hướng dẫn', { required: false }),
      items: f.list(
        'Trụ cột',
        {
          name: f.text('Tên', { max: 40 }),
          kicker: f.text('Nhãn nhỏ', { max: 40 }),
          description: f.textarea('Mô tả', { max: 300 }),
          hidden: f.bool('Ẩn trụ cột này'),
        },
        { fixed: true, titleKey: 'name' },
      ),
    },
  },
  {
    page: 'home',
    key: 'whoWeAre',
    label: 'Về chúng tôi',
    fields: {
      title: f.text('Tiêu đề'),
      description: f.textarea('Mô tả'),
      checklist: f.strings('Các ý đánh dấu ✓', { max: 120, maxItems: 8 }),
      cta: cta(),
      image: photo('Ảnh', '600 × 700 (ảnh dọc, hiện trong khung vòm)', { required: true }),
    },
  },
  {
    page: 'home',
    key: 'contactForm',
    label: 'Form cuối trang',
    fields: {
      title: f.text('Tiêu đề'),
      subtitle: f.text('Dòng phụ'),
      hint: f.text('Gợi ý trên nút gửi', { required: false }),
      submitLabel: f.text('Chữ nút gửi', { max: 40 }),
      sendingLabel: f.text('Chữ khi đang gửi', { max: 40 }),
      successMessage: f.textarea('Thông báo gửi thành công', { max: 300 }),
      errorMessage: f.textarea('Thông báo gửi lỗi', { max: 300 }),
      image: photo('Ảnh bên trái', '720 × 900', { required: true, output: 'url' }),
      fieldText: f.group('Tên các ô nhập', {
        lastName: textOf('Họ'),
        firstName: textOf('Tên'),
        email: textOf('Email'),
        phone: textOf('Số điện thoại'),
        message: textOf('Nội dung'),
      }),
    },
  },

  // ---------------- Về MEDI-LINK ----------------
  {
    page: 'about',
    key: 'hero',
    label: 'Hero',
    fields: {
      title: richTitle({ hint: `${ACCENT_HINT} Dấu | là điểm ngắt dòng trên điện thoại.` }),
      description: f.textarea('Mô tả'),
    },
  },
  {
    page: 'about',
    key: 'quote',
    label: 'Trích dẫn người sáng lập',
    fields: {
      quote: f.textarea('Câu trích dẫn', { max: 600 }),
      author: f.text('Người nói'),
      portrait: photo('Ảnh chân dung', '960 × 960 (vuông, hiển thị hình tròn; tự to nhỏ theo độ dài câu trích dẫn)'),
      portraitPlaceholder: f.text('Chữ hiện khi chưa có ảnh', { max: 40 }),
    },
  },
  {
    page: 'about',
    key: 'missionVision',
    label: 'Sứ mệnh – Tầm nhìn',
    fields: {
      items: f.list(
        'Thẻ',
        {
          label: f.text('Nhãn', { max: 40 }),
          title: f.text('Tiêu đề'),
          text: f.textarea('Nội dung', { max: 600 }),
        },
        { fixed: true, titleKey: 'label' },
      ),
    },
  },
  { page: 'about', key: 'banner', label: 'Ảnh banner', section: 'video', fields: mediaBlock() },
  {
    page: 'about',
    key: 'experts',
    label: 'Chuyên gia',
    fields: {
      title: richTitle(),
      description: f.textarea('Mô tả'),
      background: photo('Ảnh nền', '1440 × 900', { required: true, output: 'url' }),
      items: f.list(
        'Chuyên gia',
        {
          name: f.text('Họ tên', { max: 100 }),
          role: f.text('Chức danh · chuyên môn', { max: 250 }),
          photo: photo('Ảnh chân dung', '520 × 520 (vuông)'),
          mobileLast: f.bool('Trên điện thoại: đứng riêng ở cuối'),
        },
        { titleKey: 'name', maxItems: 24 },
      ),
    },
  },
  {
    page: 'about',
    key: 'hubSpoke',
    label: 'Hub – Spoke',
    alsoOn: ['home'],
    note: 'Dùng chung: hiện ở cả Trang chủ và Về MEDI-LINK.',
    fields: {
      title: richTitle(),
      description: f.textarea('Mô tả'),
      image: photo('Sơ đồ', '1260 × 920', { required: true }),
      roles: f.list(
        'Vai trò',
        {
          tag: f.text('Nhãn', { max: 30 }),
          tone: f.select('Màu nhãn', [
            { value: 'hub', label: 'Xanh đậm' },
            { value: 'spoke', label: 'Xanh nhạt' },
            { value: 'principle', label: 'Vàng' },
          ]),
          name: f.text('Tên', { max: 80 }),
          text: f.textarea('Nội dung', { max: 600 }),
        },
        { titleKey: 'name', maxItems: 6 },
      ),
      cta: cta(),
    },
  },

  // ---------------- SMO (trang Center) ----------------
  {
    page: 'center',
    key: 'hero',
    label: 'Hero',
    fields: {
      title: richTitle(),
      description: f.textarea('Mô tả'),
      cta: cta({ hidden: f.bool('Ẩn nút') }),
    },
  },
  {
    page: 'center',
    key: 'services',
    label: 'Dịch vụ',
    fields: {
      title: richTitle(),
      description: f.textarea('Mô tả'),
      background: photo('Ảnh nền', '1440 × 1100', { required: true, output: 'url' }),
      items: f.list(
        'Dịch vụ (số thứ tự tự đánh theo vị trí)',
        {
          title: f.text('Tên dịch vụ'),
          description: f.textarea('Mô tả', { required: false, max: 300 }),
          icon: f.image('Biểu tượng', { required: true, output: 'url', hint: 'Hình vuông, hiển thị 28 × 28.' }),
        },
        { titleKey: 'title', maxItems: 30 },
      ),
    },
  },

  // ---------------- Đối tác ----------------
  {
    page: 'partners',
    key: 'intro',
    label: 'Giới thiệu',
    fields: { title: f.text('Tiêu đề'), description: f.textarea('Mô tả') },
  },
  {
    page: 'partners',
    key: 'legend',
    label: 'Chú giải bản đồ',
    note: 'Màu ở đây tô cho tỉnh và ghim của các đối tác thuộc nhóm đó.',
    fields: {
      items: f.list(
        'Chú giải',
        {
          label: f.text('Tên nhóm', { max: 60 }),
          text: f.textarea('Diễn giải', { max: 300 }),
          color: f.color('Màu tỉnh và ghim'),
          textColor: f.color('Màu chữ trong danh sách (để trống = màu mặc định)', { required: false }),
        },
        { titleKey: 'label', minItems: 1, maxItems: 12 },
      ),
    },
  },
  {
    page: 'partners',
    key: 'categories',
    label: 'Nhóm lọc',
    note: 'Nhóm "Tất cả" và "Đối tác tiềm năng" là bắt buộc, có thể đổi tên.',
    fields: {
      items: f.list(
        'Nhóm',
        { label: f.text('Tên nhóm', { max: 60 }), hidden: f.bool('Ẩn tab này') },
        { titleKey: 'label', minItems: 2, maxItems: 12 },
      ),
    },
  },
  {
    page: 'partners',
    key: 'texts',
    label: 'Ghi chú',
    fields: {
      potentialNote: f.group('Ghi chú trước nhóm đối tác tiềm năng', {
        title: f.text('Tiêu đề'),
        text: f.textarea('Nội dung', { max: 400 }),
      }),
      emptyCategoryText: f.text('Chữ khi nhóm chưa có đối tác'),
      comingSoon: f.group('Điểm kết nối chưa công bố', {
        linkText: f.text('Chữ thay cho "Xem chi tiết"', { max: 60 }),
        mapNote: f.text('Chữ hiện trên bản đồ', { max: 60 }),
      }),
    },
  },
  {
    page: 'partners',
    key: 'map',
    label: 'Bản đồ',
    editor: 'map',
    note: 'Tỉnh có đối tác tự được tô màu và gắn ghim ở giữa tỉnh. Chỉ cần chỉnh khi muốn đặt chỗ khác.',
    fields: {
      eyebrow: f.text('Nhãn nhỏ', { max: 60 }),
      title: f.text('Tiêu đề'),
      pins: f.list(
        'Vị trí ghim đã chỉnh',
        {
          province: f.select(
            'Tỉnh',
            PROVINCES.map((name) => ({ value: name, label: name })),
          ),
          pinX: f.number('Ghim X', { min: 0, max: 400 }),
          pinY: f.number('Ghim Y', { min: 0, max: 560 }),
          tagX: f.number('Nhãn X', { min: 0, max: 400 }),
          tagY: f.number('Nhãn Y', { min: 0, max: 560 }),
        },
        { titleKey: 'province', maxItems: PROVINCES.length },
      ),
    },
  },

  // ---------------- Liên hệ ----------------
  {
    page: 'contact',
    key: 'intro',
    label: 'Giới thiệu',
    fields: {
      eyebrow: f.text('Nhãn nhỏ', { max: 60 }),
      title: f.text('Tiêu đề'),
      description: f.textarea('Mô tả'),
    },
  },
  {
    page: 'contact',
    key: 'form',
    label: 'Chữ của form',
    fields: {
      title: f.text('Tiêu đề'),
      description: f.textarea('Mô tả', { max: 400 }),
      submitLabel: f.text('Chữ nút gửi', { max: 40 }),
      sendingLabel: f.text('Chữ khi đang gửi', { max: 40 }),
      consent: f.textarea('Câu đồng ý', { max: 400 }),
      errorSummary: f.text('Thông báo khi nhập thiếu'),
      errorMessage: f.textarea('Thông báo gửi lỗi', { max: 300 }),
      success: f.group('Sau khi gửi thành công', {
        title: f.text('Tiêu đề'),
        message: f.textarea('Nội dung', { max: 400 }),
        again: f.text('Chữ nút gửi tiếp', { max: 60 }),
      }),
      image: photo('Ảnh bên trái', '720 × 900', { required: true, output: 'url' }),
      fieldText: f.group('Tên và chữ gợi ý của các ô', {
        lastName: textOf('Họ', true),
        firstName: textOf('Tên', true),
        email: textOf('Email', true),
        phone: textOf('Số điện thoại', true),
        topic: textOf('Chủ đề'),
        message: textOf('Nội dung', true),
      }),
    },
  },
  {
    page: 'contact',
    key: 'topics',
    label: 'Chủ đề',
    note: 'Mã của chủ đề dùng trong link /lien-he?chu-de=<mã>.',
    fields: {
      items: f.list(
        'Chủ đề',
        { label: f.text('Tên chủ đề', { max: 60 }) },
        { titleKey: 'label', minItems: 1, maxItems: 12 },
      ),
    },
  },
  {
    page: 'contact',
    key: 'company',
    label: 'Thông tin công ty',
    alsoOn: ['layout'],
    note: 'Dùng chung: trang Liên hệ và chân trang của toàn website.',
    fields: {
      company: f.text('Tên công ty'),
      taxCode: f.text('Mã số thuế', { max: 30 }),
      phone: f.text('Điện thoại', { max: 30 }),
      email: f.text('Email', { max: 120 }),
      address: f.text('Địa chỉ', { max: 300 }),
      copyright: f.textarea('Dòng bản quyền ở chân trang', { max: 400 }),
    },
  },

  // ---------------- Tin tức (/tin-tuc) ----------------
  {
    page: 'news',
    key: 'hero',
    label: 'Đầu trang',
    fields: {
      breadcrumbHome: f.text('Đường dẫn: chữ "Trang chủ"', { max: 40 }),
      breadcrumbCurrent: f.text('Đường dẫn: tên trang này', { max: 40 }),
      title: richTitle(),
      description: f.textarea('Mô tả'),
    },
  },
  {
    page: 'news',
    key: 'texts',
    label: 'Chữ của danh sách bài viết',
    note: 'Bài viết là các sự kiện đặt ở Trang chủ hoặc Về MEDI-LINK (tạo ở mục Sự kiện). Bài đầu tiên là Tin nổi bật.',
    fields: {
      featuredLabel: f.text('Nhãn tin nổi bật', { max: 40 }),
      listTitle: f.text('Tiêu đề danh sách', { max: 60 }),
      empty: f.text('Chữ khi mục chưa có bài', { max: 200 }),
      pagination: f.text('Tên vùng phân trang (cho trình đọc màn hình)', { max: 60, style: false }),
      nextPage: f.text('Nút trang sau (cho trình đọc màn hình)', { max: 60, style: false }),
    },
  },
  {
    page: 'news',
    key: 'tabs',
    label: 'Tab lọc bài viết',
    note: 'Bài thuộc một tab khi "lĩnh vực" trong nhãn của sự kiện (phần sau năm, ví dụ "2026 · Câu chuyện" thì là "Câu chuyện") trùng với "Lĩnh vực" của tab. Bài không trùng tab nào chỉ hiện ở tab hiện tất cả.',
    fields: {
      allLabel: f.text('Tên tab hiện tất cả', { max: 30 }),
      items: f.list(
        'Tab',
        {
          label: f.text('Tên tab', { max: 40 }),
          field: f.text('Lĩnh vực của sự kiện', { max: 60, style: false }),
          hidden: f.bool('Ẩn tab này'),
        },
        { titleKey: 'label', maxItems: 8 },
      ),
    },
  },
  {
    page: 'news',
    key: 'explore',
    label: 'Khám phá MEDI-LINK (cột bên phải)',
    fields: {
      title: f.text('Tiêu đề', { max: 60 }),
      links: f.list(
        'Liên kết',
        {
          title: f.text('Tên', { max: 60 }),
          description: f.textarea('Mô tả', { max: 200 }),
          href: f.link('Liên kết', { hint: LINK_HINT }),
        },
        { titleKey: 'title', maxItems: 6 },
      ),
    },
  },
  {
    page: 'news',
    key: 'contact',
    label: 'Khối liên hệ (cột bên phải)',
    fields: {
      label: f.text('Nhãn nhỏ', { max: 40 }),
      title: f.text('Tiêu đề', { max: 100 }),
      cta: cta(),
    },
  },
];

// Mỗi ô chữ có thêm tuỳ chọn cỡ chữ và màu chữ (xem withTextStyles).
export const BLOCKS = withTextStyles(RAW_BLOCKS);

const byId = new Map(BLOCKS.map((b) => [`${b.page}/${b.key}`, b]));

export const findBlock = (page, key) => byId.get(`${page}/${key}`) ?? null;

// Khối hiện trên menu quản trị của một trang, gồm cả khối dùng chung đặt ở trang khác.
export const blocksForAdminPage = (page) => BLOCKS.filter((b) => b.page === page || b.alsoOn?.includes(page));

export const blockLabel = (block) => `${PAGES[block.page]} › ${block.label}`;
