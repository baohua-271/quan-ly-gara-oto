/** Đọc số nguyên an toàn từ body/query/params (số hoặc chuỗi chữ số); trả NaN nếu không hợp lệ. */
const docSoNguyen = (giaTri) => {
  if (typeof giaTri === 'number') return Number.isSafeInteger(giaTri) ? giaTri : NaN;
  if (typeof giaTri === 'string' && /^-?\d+$/.test(giaTri.trim())) {
    const so = Number(giaTri.trim());
    return Number.isSafeInteger(so) ? so : NaN;
  }
  return NaN;
};

module.exports = { docSoNguyen };
