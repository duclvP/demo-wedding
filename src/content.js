/** Nội dung chữ — chỉnh sửa tại đây, không cần đụng layout */

const ADDRESS_BRIDE = 'Thôn Nam Liên, Xã Hải Châu, Tỉnh Nghệ An';
const ADDRESS_GROOM = 'Thôn An Lễ, Xã Sơn Tiến, Tỉnh Hà Tĩnh';

/** father / mother / address: để null nếu không muốn hiển thị */
const BRIDE_SIDE = {
  label: 'Nhà Gái',
  father: 'Vũ Văn Lâm',
  mother: 'Trương Thị Lan',
  address: ADDRESS_BRIDE,
};
const GROOM_SIDE = {
  label: 'Nhà Trai',
  father: 'Nguyễn Văn Quốc',
  mother: 'Hồ Thị Minh',
  address: ADDRESS_GROOM,
};

export const content = {
  hero: {
    kicker: 'Wedding',
    /** Hiển thị theo đúng thứ tự này (bản nhà trai: chú rể trước) */
    names: ['Tiến Mạnh', 'Vũ Hoa'],
    dateLine: '02. 02. 2027',
    /** Câu viết tay dưới ảnh bìa */
    verse: 'Hai nhà chung một niềm vui,\nMong được đón bạn đến chung vui',
  },

  families: {
    /** Hai cột gia đình, hiển thị trái → phải theo thứ tự này */
    sides: [GROOM_SIDE, BRIDE_SIDE],
    /** Tên chú rể & cô dâu — dòng tên lớn giữa thiệp */
    fullNames: ['Tiến Mạnh', 'Vũ Hoa'],
  },

  invitation: {
    kicker: 'Trân Trọng Kính Mời',
    /** Tên khách mặc định — thay bằng link /hoa (→ Bạn Hoa), /co-lan (→ Cô Lan) hoặc ?khach=Tên%20Khách */
    defaultGuest: 'Quý khách',
    title: 'Tham Dự Tiệc Mừng Lễ Thành Hôn\nCủa Hai Con Chúng Tôi',
    /** Chữ đè lên 3 ảnh */
    dateParts: ['02', '02', '2027'],
  },

  events: {
    mapLabel: 'XEM VỊ TRÍ',
    items: [
      {
        id: 'thanh-hon',
        title: 'Tiệc Mừng Lễ Thành Hôn',
        time: '10:30, Thứ Ba',
        /** dd. mm. yyyy */
        date: '02. 02. 2027',
        lunar: '( Tức Ngày 26 Tháng 12 Năm Bính Ngọ )',
        /** TODO: khách chưa gửi toạ độ ghim — nút chỉ đường đang tìm theo địa chỉ (thêm mapQuery) */
        places: [{ label: 'Tư Gia Nhà Trai', address: ADDRESS_GROOM }],
      },
      /** Tiệc bên kia — thẻ nhỏ, không có địa chỉ / nút bản đồ như mẫu */
      {
        id: 'tiec-ben-kia',
        title: 'Tiệc Mừng Lễ Vu Quy',
        time: '10:30, Thứ Tư',
        date: '27. 01. 2027',
        lunar: '( Tức Ngày 20 Tháng 12 Năm Bính Ngọ )',
        places: [{ label: 'Tư Gia Nhà Gái', address: null }],
      },
      /** TODO: khách chưa cho giờ làm lễ — có thì thêm một mục ở đây */
    ],
  },

  /** Ảnh lớn có câu chữ viết tay */
  quoteImage: 'Two hearts, one love,\none beautiful journey',

  /** Hai chân dung nghiêng — photo là khóa trong image.js */
  couple: [
    { role: 'Chú rể', name: 'Tiến Mạnh', photo: 'groom' },
    { role: 'Cô dâu', name: 'Vũ Hoa', photo: 'bride' },
  ],

  /** Đoạn viết tay dưới hai chân dung */
  love: 'Cảm ơn vì giữa bao người, chúng mình đã tìm thấy nhau.\nTừ hôm nay, mình cùng về chung một nhà, cùng nhau vun vén những ngày bình thường và nắm tay nhau đi thật lâu.',

  memories: {
    title: 'Our memories',
    text: '"Mỗi bức ảnh là một khoảnh khắc chúng mình muốn giữ lại và chia sẻ cùng những người thân yêu."',
  },

  calendar: {
    title: 'Save The Date',
    /** Ngày khoanh tim trên lịch tháng — để null thì ẩn lịch */
    dateIso: '2027-02-02',
  },

  rsvp: {
    /**
     * Link Web App của Google Apps Script dùng chung — lời chúc lưu vào Sheet riêng của thiệp
     * (theo coupleId) và gửi email thông báo. Xem google-apps-script/README.md
     * Để '' thì form chỉ hiện lời cảm ơn, không lưu gì.
     */
    endpoint: 'https://script.google.com/macros/s/AKfycbxGFb49383QZuzEF1D_sx_JSNSCecscN3j2aZShNuCGpbDiKK9bwoPawGo5Y_pKbacu/exec',
    /** Slug riêng của thiệp trong script dùng chung — không đổi sau khi đã có lời chúc */
    coupleId: 'tien-manh-vu-hoa-nha-trai',
    coupleName: 'Tiến Mạnh & Vũ Hoa (nhà trai)',
    /** false = tạm ẩn toàn bộ form gửi lời chúc & xác nhận */
    show: true,
    /** false = tạm ẩn ô xác nhận tham dự & số người, chỉ nhận lời chúc */
    askAttend: true,
    title: 'Xác Nhận Tham Dự',
    intro: 'Hãy xác nhận tham dự để chúng mình chuẩn bị đón tiếp thật chu đáo. Trân Trọng!',
    /** Chữ trên thanh nổi cuối màn hình */
    barLabel: 'Gửi lời chúc...',
    placeholders: {
      name: 'Tên của bạn',
      message: 'Lời chúc gửi Dâu Rể',
      attend: 'Bạn sẽ tham dự chứ?',
      guestCount: 'Số lượng người tham dự',
    },
    attendYes: 'Có, tôi sẽ tham dự',
    attendNo: 'Tôi bận, rất tiếc không thể tham dự',
    submit: 'Gửi xác nhận',
    sending: 'Đang gửi...',
    error: 'Gửi chưa được, bạn kiểm tra mạng rồi thử lại nhé!',
    thanks: 'Cảm ơn bạn! Lời chúc của bạn đã được ghi nhận.',
  },

  /** Hộp mừng cưới — để accounts: [] để ẩn nút "Gửi mừng cưới" */
  gift: {
    button: 'Gửi Quà Mừng Cưới',
    title: 'Hộp Quà Mừng Cưới',
    copyLabel: 'Copy STK',
    copiedLabel: 'Đã copy',
    saveQrLabel: 'Lưu ảnh QR',
    /** QR khách gửi — đã giải mã: BIN 970422 (MB Bank), STK khớp chữ trên ảnh */
    accounts: [
      {
        holder: 'NGUYEN TIEN MANH',
        number: '959521091995',
        bank: 'MB Bank',
        qr: '/images/qr-mb.png',
      },
    ],
  },

  thanks: {
    title: 'Thank You',
    text: 'Từ tận đáy lòng, chúng mình cảm ơn bạn đã dành tình cảm và sự hiện diện cho ngày vui này. Chính bạn đã góp phần làm nên một kỷ niệm hạnh phúc mà chúng mình sẽ luôn trân trọng.',
    sign: 'Tiến Mạnh & Vũ Hoa',
  },

  /** Nhạc nền — file đặt trong public/ (vd: public/music/music.mp3 → /music/music.mp3) */
  music: {
    src: '/music/beautiful-in-white.mp3',
    /** 0–1 */
    volume: 0.45,
  },
};
