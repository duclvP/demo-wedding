/**
 * Đường dẫn ảnh — file trong public/images/
 * Thêm ảnh mới: bỏ file vào public/images/ rồi thêm đường dẫn vào đây.
 */
export const images = {
  /** Ảnh bìa 2:3 — "SAVE the DATE" + tên đè lên phần dưới */
  hero: '/images/rem-3.jpg',
  /** 3 ảnh dọc khung hồng (chữ ngày / tháng / năm đè lên) — bản nhà trai: chú rể, ảnh đôi, cô dâu */
  dateStrip: ['/images/chu-re.jpg', '/images/studio-4.jpg', '/images/co-dau.jpg'],
  /** Ảnh lớn "Two hearts, one love…" (chữ đè 1/4 dưới) */
  quote: '/images/hoa-2.jpg',
  /** Ảnh nền đếm ngược (chữ đè 1/3 dưới) */
  countdown: '/images/rem-2.jpg',
  /** Our Moments: ảnh dọc trên, ảnh nhỏ phải (ảnh ngang), ảnh lớn dưới */
  moments: ['/images/rem-1.jpg', '/images/sanh-1.jpg', '/images/studio-1.jpg'],
  /** Ảnh lớn + dải ảnh nhỏ — số chẵn ảnh, chỉ ảnh dọc, không lặp ảnh đã dùng ở các mục khác (khách yêu cầu) */
  album: ['/images/hoa-3.jpg', '/images/sanh-3.jpg', '/images/studio-3.jpg', '/images/hoa-1.jpg'],
  /** Ảnh tròn cạnh nút mừng cưới */
  circle: '/images/sanh-2.jpg',
  /** Ảnh trong hộp quà mừng cưới */
  gift: '/images/hoa-1.jpg',
  /** Ảnh mục Thank You — mặt ở 1/3 trên */
  thankYou: '/images/studio-2.jpg',

  /** Họa tiết lấy từ trang mẫu lovecard.click/mau-49 */
  deco: {
    heart: '/images/deco-heart.png',
    calla: '/images/deco-calla.png',
    callaCorner: '/images/deco-calla-corner.png',
    timeline: '/images/deco-timeline.png',
    wreath: '/images/deco-wreath.png',
    bouquet: '/images/deco-bouquet.png',
    fork: '/images/deco-fork.png',
    rings: '/images/deco-rings.png',
  },
};
