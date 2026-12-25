const SO_LAN_TOI_DA = 5;
const THOI_GIAN_CHAN_MS = 15 * 60 * 1000;
const SO_KHOA_TOI_DA = 10000;

const lanSai = new Map(); // khóa → { soLan, hetHan }

const donHetHan = (bayGio) => {
  for (const [khoa, { hetHan }] of lanSai) if (hetHan <= bayGio) lanSai.delete(khoa);
};

/**
 * Đếm trước khi so mật khẩu để nhiều yêu cầu gửi cùng lúc cũng không vượt giới hạn.
 * @returns {boolean} false nếu đã sai quá nhiều lần và còn trong thời gian chặn
 */
const choPhepThu = (khoa, bayGio = Date.now()) => {
  if (lanSai.size >= SO_KHOA_TOI_DA) donHetHan(bayGio);
  const cu = lanSai.get(khoa);
  const soLan = cu && cu.hetHan > bayGio ? cu.soLan : 0;
  if (soLan >= SO_LAN_TOI_DA) return false;
  lanSai.set(khoa, { soLan: soLan + 1, hetHan: bayGio + THOI_GIAN_CHAN_MS });
  return true;
};

const xoaLanSai = (khoa) => lanSai.delete(khoa);

module.exports = { choPhepThu, xoaLanSai };
