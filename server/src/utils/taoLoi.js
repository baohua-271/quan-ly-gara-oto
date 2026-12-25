/**
 * Tạo lỗi nghiệp vụ kèm statusCode và errorCode để error middleware trả về đúng API Contract.
 * @param {number} statusCode Mã HTTP (400, 403, 404, 409...)
 * @param {string} errorCode Mã lỗi UPPER_SNAKE_CASE
 * @param {string} message Thông báo tiếng Việt cho người dùng
 * @param {object} [chiTiet] Dữ liệu bổ sung (ví dụ số nợ mới nhất)
 * @returns {Error}
 */
const taoLoiNghiepVu = (statusCode, errorCode, message, chiTiet) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.errorCode = errorCode;
  if (chiTiet) err.chiTiet = chiTiet;
  return err;
};

module.exports = { taoLoiNghiepVu };
