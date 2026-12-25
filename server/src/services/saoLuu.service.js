const saoLuuRepo = require('../repositories/saoLuu.repo');

const MOT_GIO = 60 * 60 * 1000;
// Kiểm tra mỗi giờ và sao lưu khi bản gần nhất đã đủ 23 giờ, để khoảng cách không quá 24 giờ.
const TUOI_TOI_DA_GIO = 23;

const canSaoLuu = (lanCuoi, bayGio = new Date()) =>
  !lanCuoi || bayGio - lanCuoi >= TUOI_TOI_DA_GIO * MOT_GIO;

const taoTenTep = (bayGio = new Date()) =>
  `QuanLyGaraOto_${bayGio.toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '_')}.bak`;

const saoLuuNeuDenHan = async (thuMuc) => {
  try {
    if (!canSaoLuu(await saoLuuRepo.layLanSaoLuuCuoi())) return;
    const dauNgan = thuMuc.includes('\\') ? '\\' : '/';
    const duongDan = `${thuMuc.replace(/[\\/]+$/, '')}${dauNgan}${taoTenTep()}`;
    await saoLuuRepo.saoLuu(duongDan);
    console.log(`Đã sao lưu CSDL vào ${duongDan}`);
  } catch (err) {
    console.error('Sao lưu CSDL thất bại, sẽ thử lại sau 1 giờ:', err.message);
  }
};

/** Tự động sao lưu mỗi 24 giờ (Spec 6.4). Thư mục nên là ổ mạng ngoài máy chủ CSDL. */
const batDauSaoLuuTuDong = (thuMuc) => {
  if (!thuMuc) {
    console.warn('Chưa đặt SAO_LUU_THU_MUC: không sao lưu tự động.');
    return null;
  }
  saoLuuNeuDenHan(thuMuc);
  return setInterval(saoLuuNeuDenHan, MOT_GIO, thuMuc);
};

module.exports = { canSaoLuu, taoTenTep, saoLuuNeuDenHan, batDauSaoLuuTuDong };
