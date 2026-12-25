const nhatKyService = require('../services/nhatKy.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { docMa, docNgay, docChuoi } = require('../utils/kiemTraDauVao');

const KET_QUA = ['ThanhCong', 'TuChoi', 'Loi'];
const TRANG_TOI_DA = 100000;

const docKetQua = (giaTri) => {
  if (giaTri && !KET_QUA.includes(giaTri)) {
    throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', 'Kết quả cần lọc không hợp lệ!');
  }
  return giaTri || null;
};

const nhatKyController = {
  // GET /api/v1/nhat-ky?trang=&ngay=&ketQua=&tenDangNhap=
  async layNhatKy(req, res, next) {
    try {
      const { trang, ngay, ketQua, tenDangNhap } = req.query;
      const data = await nhatKyService.layNhatKy({
        trang: Math.min(trang ? docMa(trang, 'Trang') : 1, TRANG_TOI_DA),
        ngay: ngay ? docNgay(ngay, 'Ngày') : null,
        ketQua: docKetQua(ketQua),
        tenDangNhap: docChuoi(tenDangNhap, 'Tên đăng nhập', { toiDa: 50 }),
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = nhatKyController;
