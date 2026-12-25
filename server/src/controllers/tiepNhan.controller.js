const tiepNhanService = require('../services/tiepNhan.service');
const { docHoacTuChoi } = require('../services/ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay } = require('../utils/ngayNghiepVu');
const { layKhoaSoKhopBienSo } = require('../utils/bienSo');
const { docMa, docChuoi, docNgay, docKhoaYeuCau } = require('../utils/kiemTraDauVao');

const DINH_DANG_KHOA_BIEN_SO = /^[A-Z0-9]{4,15}$/;
const DINH_DANG_DIEN_THOAI = /^\+?\d{8,15}$/;
const DINH_DANG_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const docBienSo = (giaTri) => {
  const bienSo = docChuoi(giaTri, 'Biển số', { toiDa: 20, batBuoc: true });
  if (!DINH_DANG_KHOA_BIEN_SO.test(layKhoaSoKhopBienSo(bienSo))) {
    throw taoLoiNghiepVu(400, 'BIEN_SO_KHONG_HOP_LE', 'Biển số không đúng định dạng!');
  }
  return bienSo;
};

const docThongTinXe = (body) => {
  const dienThoai = docChuoi(body.dienThoai, 'Điện thoại', { toiDa: 20, batBuoc: true });
  if (!DINH_DANG_DIEN_THOAI.test(dienThoai.replace(/[\s.-]/g, ''))) {
    throw taoLoiNghiepVu(400, 'DIEN_THOAI_KHONG_HOP_LE', 'Điện thoại không đúng định dạng!');
  }
  const email = docChuoi(body.email, 'Email', { toiDa: 254 });
  if (email && !DINH_DANG_EMAIL.test(email)) {
    throw taoLoiNghiepVu(400, 'EMAIL_KHONG_HOP_LE', 'Email không đúng định dạng!');
  }
  return {
    bienSo: docBienSo(body.bienSo),
    maHieuXe: docMa(body.maHieuXe, 'Hiệu xe'),
    tenChuXe: docChuoi(body.tenChuXe, 'Tên chủ xe', { toiDa: 100, batBuoc: true }),
    dienThoai,
    diaChi: docChuoi(body.diaChi, 'Địa chỉ', { toiDa: 255, batBuoc: true }),
    email,
  };
};

const tiepNhanController = {
  // GET /api/v1/tiep-nhan?ngay=2026-12-25
  async layThongTinNgay(req, res, next) {
    try {
      const ngay = req.query.ngay ? docNgay(req.query.ngay, 'Ngày tiếp nhận') : layNgayHomNay();
      res.json({ success: true, data: await tiepNhanService.layThongTinNgay(ngay) });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/v1/tiep-nhan/xe?bienSo=51A-123.45 (data = null khi chưa có hồ sơ)
  async timHoSoTheoBienSo(req, res, next) {
    try {
      res.json({
        success: true,
        data: await tiepNhanService.timHoSoTheoBienSo(docBienSo(req.query.bienSo)),
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/v1/tiep-nhan
  async tiepNhanXe(req, res, next) {
    try {
      const body = req.body || {};
      const yeuCau = {
        maTK: req.user.maTK,
        thaoTac: 'TIEP_NHAN_XE',
        doiTuong: 'TIEP_NHAN_XE',
        tomTat: { bienSo: body.bienSo, ngayTiepNhan: body.ngayTiepNhan },
      };
      const duLieu = await docHoacTuChoi(yeuCau, () => ({
        khoaYeuCau: docKhoaYeuCau(body.khoaYeuCau),
        ngayTiepNhan: docNgay(body.ngayTiepNhan, 'Ngày tiếp nhận'),
        ghiChu: docChuoi(body.ghiChu, 'Ghi chú', { toiDa: 500 }),
        xe: docThongTinXe(body),
      }));
      const { luot, isGuiLap } = await tiepNhanService.tiepNhanXe(req.user, duLieu);
      res.status(isGuiLap ? 200 : 201).json({
        success: true,
        message: isGuiLap
          ? 'Lượt tiếp nhận này đã được ghi trước đó.'
          : `Tiếp nhận xe ${luot.bienSo} thành công!`,
        data: { ...luot, isGuiLap },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = tiepNhanController;
