/**
 * Đường dẫn ảnh — file trong public/images/ (họa tiết của mẫu thiepso05 nằm trong public/images/mau05/)
 * Thêm ảnh mới: bỏ file vào public/images/ rồi thêm đường dẫn vào đây.
 * *Position = object-position khi ảnh dọc bị cắt vừa khung (vd 'center 10%' = lấy phần trên).
 * Ảnh từ album Google Photos khách gửi (issue #37): do-* = nền tim hoa hồng đỏ, studio-* = nền xám/trắng, hoa-* = nền hoa khô.
 */
export const images = {
  /** Ảnh trồi lên khỏi phong bì khi mở thiệp (khung 305×380, bo góc) */
  hero: '/images/do-5.jpg',
  heroPosition: 'center top',
  /** Ảnh ngang dưới tên đỏ "Trân trọng báo tin…" (khung 387×240) */
  couple: '/images/hoa-14.jpg',
  couplePosition: 'center 30%',
  /** 3 ảnh dọc dưới tên khách: chú rể, ảnh đôi, cô dâu */
  dateStrip: ['/images/studio-9.jpg', '/images/hoa-15.jpg', '/images/hoa-21.jpg'],
  /** Ảnh tròn trong khung hoa, trên nút "Gửi mừng cưới" */
  circle: '/images/hoa-20.jpg',
  circlePosition: 'center 12%',
  /** Our memories — lưới 2 cột, nền đỏ xen kẽ váy cưới trắng (số chẵn) */
  album: [
    '/images/do-1.jpg',
    '/images/studio-10.jpg',
    '/images/do-2.jpg',
    '/images/studio-11.jpg',
    '/images/do-4.jpg',
    '/images/hoa-16.jpg',
    '/images/do-6.jpg',
    '/images/hoa-17.jpg',
    '/images/do-7.jpg',
    '/images/studio-12.jpg',
    '/images/studio-8.jpg',
    '/images/studio-13.jpg',
  ],
  /** Ảnh trong hộp quà mừng cưới */
  gift: '/images/do-7.jpg',
  /** Ảnh mục Thank You (chữ phủ nửa dưới — chọn ảnh mặt ở 1/3 trên) */
  thankYou: '/images/hoa-18.jpg',
};
