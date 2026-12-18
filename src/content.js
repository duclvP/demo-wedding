/** Nội dung chữ — chỉnh sửa tại đây, không cần đụng layout */

const ADDRESS_GROOM = 'Xóm Mỹ Quan, xã Hùng Châu, tỉnh Nghệ An';
const ADDRESS_BRIDE = 'Xóm Phúc Mỹ, xã Hải Châu, tỉnh Nghệ An';

/** father / mother / address: để null nếu không muốn hiển thị */
const GROOM_SIDE = {
  label: 'Nhà Trai',
  father: 'Nguyễn Đức Lý',
  mother: 'Hoàng Thị Hương',
  address: ADDRESS_GROOM,
};
const BRIDE_SIDE = {
  label: 'Nhà Gái',
  father: 'Phạm Bá Trực',
  mother: 'Hoàng Thị An',
  address: ADDRESS_BRIDE,
};

export const content = {
  hero: {
    /** Chữ nhấp nháy dưới phong bì đóng (màn đầu) */
    openHint: '- Nhấp vào thiệp để mở -',
    /** Tên hai bên trái/phải trái tim, dưới phong bì — hiển thị theo đúng thứ tự này */
    names: ['Sỹ Huỳnh', 'Phạm Sáng'],
    /** Chữ dọc bên trái phần gia đình */
    letter: ['Thư', 'Mời', 'Cưới'],
  },

  /** "TRÂN TRỌNG BÁO TIN LỄ THÀNH HÔN CỦA" — phần event tô đỏ */
  announce: {
    before: 'Trân trọng báo tin',
    event: 'Lễ Thành Hôn',
    after: 'của',
  },

  families: {
    /** Hai cột gia đình, hiển thị trái → phải theo thứ tự này */
    sides: [GROOM_SIDE, BRIDE_SIDE],
    /** Tên cô dâu & chú rể (đỏ, dưới "Trân trọng báo tin"), cũng là dòng ký tên cuối thiệp */
    fullNames: ['Sỹ Huỳnh', 'Phạm Sáng'],
  },

  invitation: {
    kicker: 'Trân Trọng Kính Mời',
    /** Tên khách mặc định — thay bằng link /hoa (→ Bạn Hoa), /co-lan (→ Cô Lan) hoặc ?khach=Tên%20Khách */
    defaultGuest: 'Quý khách',
    /** Ngày chính dưới tên: "27.12" / "2026" */
    dateParts: ['27', '12', '2026'],
  },

  events: {
    mapLabel: 'Xem chỉ đường',
    items: [
      {
        id: 'le-thanh-hon',
        title: 'Lễ Thành Hôn',
        time: '11:00 - Chủ Nhật',
        date: '27. 12. 2026',
        lunar: '( Tức Ngày 19 Tháng 11 Năm Bính Ngọ )',
        places: [{ label: 'Tư Gia Nhà Trai', address: ADDRESS_GROOM }],
      },
      {
        id: 'tiec-mung-cuoi',
        title: 'Tiệc Mừng Lễ Thành Hôn',
        time: '12:30 - Chủ Nhật',
        date: '27. 12. 2026',
        lunar: '( Tức Ngày 19 Tháng 11 Năm Bính Ngọ )',
        places: [{ label: 'Tư Gia Nhà Trai', address: ADDRESS_GROOM }],
      },
    ],
  },

  calendar: {
    title: 'Save The Date',
    /** Ngày được đánh dấu trên lịch (một ngày hoặc mảng nhiều ngày cùng tháng) — để null thì ẩn lịch */
    dateIso: '2026-12-27',
  },

  rsvp: {
    /**
     * Link Web App của Google Apps Script — lời chúc sẽ lưu vào Google Sheets
     * và gửi email thông báo. Cách lấy link: xem google-apps-script/README.md
     * Để '' thì form chỉ hiện lời cảm ơn, không lưu gì.
     */
    endpoint: 'https://script.google.com/macros/s/AKfycbxGFb49383QZuzEF1D_sx_JSNSCecscN3j2aZShNuCGpbDiKK9bwoPawGo5Y_pKbacu/exec',
    /** Slug riêng của thiệp trong script dùng chung — không đổi sau khi đã có lời chúc */
    coupleId: 'sy-huynh-pham-sang-nha-trai',
    coupleName: 'Sỹ Huỳnh & Phạm Sáng (nhà trai)',
    /** false = tạm ẩn toàn bộ form gửi lời chúc & xác nhận */
    show: true,
    /** false = tạm ẩn ô xác nhận tham dự & số người, chỉ nhận lời chúc */
    askAttend: true,
    title: 'Gửi Lời Chúc & Xác Nhận',
    placeholders: {
      name: 'Tên của bạn là gì ?',
      message: 'Gửi lời chúc cho cô dâu & chú rể',
      attend: 'Xác nhận tham dự ?',
      guestCount: 'Bạn đi bao nhiêu người ?',
    },
    attendYes: 'Có, mình sẽ đến',
    attendNo: 'Xin lỗi, hôm đấy mình không tới được :(',
    submit: 'Gửi Xác Nhận',
    sending: 'Đang gửi...',
    error: 'Gửi chưa được, bạn kiểm tra mạng rồi thử lại nhé!',
    thanks: 'Cảm ơn bạn! Lời chúc của bạn đã được ghi nhận.',
  },

  /** Hộp mừng cưới — để accounts: [] để ẩn nút "Gửi mừng cưới" */
  gift: {
    button: 'Gửi Mừng Cưới',
    title: 'Hộp Quà Mừng Cưới',
    copyLabel: 'Copy STK',
    copiedLabel: 'Đã copy',
    saveQrLabel: 'Lưu ảnh QR',
    accounts: [
      {
        holder: 'NGUYEN SY HUYNH',
        number: '102872462146',
        bank: 'VietinBank',
        qr: '/images/qr-vietinbank.png',
      },
      {
        holder: 'PHAM THI SANG',
        number: '06079367501',
        bank: 'TPBank',
        qr: '/images/qr-tpbank.png',
      },
    ],
  },

  memories: {
    title: 'Our memories',
    text: '"Từ những lần gặp gỡ đầu tiên đến hôm nay, chúng tôi đã tìm thấy một nửa của mình. Đây là câu chuyện tình yêu được viết nên bằng những khoảnh khắc đẹp nhất."',
  },

  thanks: {
    title: 'Thank You',
    text: 'Từ tận đáy lòng, chúng mình cảm ơn bạn đã dành tình cảm và sự hiện diện cho ngày vui này. Chính bạn đã góp phần làm nên một kỷ niệm hạnh phúc mà chúng mình sẽ luôn trân trọng.',
  },

  /** Nhạc nền — file đặt trong public/ (vd: public/music/music.mp3 → /music/music.mp3) */
  music: {
    src: '/music/music.mp3',
    /** 0–1 */
    volume: 0.45,
  },
};
