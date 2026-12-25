const { taoLoiNghiepVu } = require('./taoLoi');
const { docSoNguyen } = require('./docDuLieu');
const { laNgayHopLe } = require('./ngayNghiepVu');

const DINH_DANG_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const baoSai = (message, errorCode = 'DU_LIEU_KHONG_HOP_LE') =>
  taoLoiNghiepVu(400, errorCode, message);

/** Đọc mã (khóa chính) là số nguyên dương. */
const docMa = (giaTri, ten) => {
  const ma = docSoNguyen(giaTri);
  if (!(ma > 0)) throw baoSai(`${ten} không hợp lệ!`);
  return ma;
};

/** Đọc số nguyên không âm (giá, số lượng). */
const docSoKhongAm = (giaTri, ten) => {
  const so = docSoNguyen(giaTri);
  if (!(so >= 0)) throw baoSai(`${ten} phải là số nguyên không âm!`);
  return so;
};

/** Đọc chuỗi đã cắt khoảng trắng; trả null nếu rỗng và không bắt buộc. */
const docChuoi = (giaTri, ten, { toiDa, batBuoc = false }) => {
  const chuoi = String(giaTri ?? '').trim();
  if (!chuoi && batBuoc) throw baoSai(`${ten} không được để trống!`);
  if (chuoi.length > toiDa) throw baoSai(`${ten} tối đa ${toiDa} ký tự!`);
  return chuoi || null;
};

const docNgay = (giaTri, ten) => {
  if (!laNgayHopLe(giaTri)) throw baoSai(`${ten} không hợp lệ!`, 'NGAY_KHONG_HOP_LE');
  return giaTri;
};

const docKhoaYeuCau = (giaTri) => {
  const khoa = String(giaTri || '');
  if (!DINH_DANG_UUID.test(khoa)) {
    throw baoSai('Thiếu hoặc sai khóa yêu cầu (UUID)!', 'THIEU_KHOA_YEU_CAU');
  }
  return khoa.toLowerCase();
};

module.exports = { docMa, docSoKhongAm, docChuoi, docNgay, docKhoaYeuCau };
