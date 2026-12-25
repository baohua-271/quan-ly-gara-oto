// Cookie phiên theo Spec 6.4. SameSite=Strict chặn trang khác gửi kèm phiên (CSRF).
const TEN_COOKIE = 'gara_phien';
const TUY_CHON_COOKIE = { httpOnly: true, secure: true, sameSite: 'strict', path: '/api' };

/** Lấy mã phiên từ header Cookie; trả null nếu không có. */
const docCookiePhien = (req) => {
  const cap = String(req.headers.cookie || '')
    .split(';')
    .map((phan) => phan.trim())
    .find((phan) => phan.startsWith(`${TEN_COOKIE}=`));
  return cap ? cap.slice(TEN_COOKIE.length + 1) : null;
};

module.exports = { TEN_COOKIE, TUY_CHON_COOKIE, docCookiePhien };
