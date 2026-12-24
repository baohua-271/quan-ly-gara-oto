const thuTienService = require('../services/thuTien.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { laNgayHopLe } = require('../utils/ngayNghiepVu');
const { docSoNguyen } = require('../utils/docDuLieu');

const DINH_DANG_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DINH_DANG_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DO_DAI_EMAIL_TOI_DA = 254;
const DO_DAI_GHI_CHU_TOI_DA = 500;

const docMaDuong = (giaTri, tenTruong) => {
  const ma = docSoNguyen(giaTri);
  if (!(ma > 0)) throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', `${tenTruong} không hợp lệ!`);
  return ma;
};

/** Email trên BM4: không gửi → dùng email hồ sơ; chuỗi rỗng → không có email; có giá trị → đúng định dạng. */
const docEmail = (body) => {
  if (!Object.prototype.hasOwnProperty.call(body, 'emailApDung')) return undefined;
  const email = String(body.emailApDung ?? '').trim();
  if (!email) return null;
  if (email.length > DO_DAI_EMAIL_TOI_DA || !DINH_DANG_EMAIL.test(email)) {
    throw taoLoiNghiepVu(400, 'EMAIL_KHONG_HOP_LE', 'Email không đúng định dạng!');
  }
  return email;
};

/** Kiểm tra định dạng đầu vào phiếu thu (lớp 2 – backend). Quy tắc QĐ4 do service kiểm tra. */
const docDuLieuPhieuThu = (body) => {
  const khoaYeuCau = String(body.khoaYeuCau || '');
  if (!DINH_DANG_UUID.test(khoaYeuCau)) {
    throw taoLoiNghiepVu(400, 'THIEU_KHOA_YEU_CAU', 'Thiếu hoặc sai khóa yêu cầu (UUID)!');
  }
  const soTienThu = docSoNguyen(body.soTienThu);
  if (!(soTienThu > 0)) {
    throw taoLoiNghiepVu(
      400,
      'SO_TIEN_THU_KHONG_HOP_LE',
      'Số tiền thu phải là số nguyên đồng lớn hơn 0!'
    );
  }
  if (!laNgayHopLe(body.ngayThuTien)) {
    throw taoLoiNghiepVu(400, 'NGAY_THU_KHONG_HOP_LE', 'Ngày thu tiền không hợp lệ!');
  }
  const ghiChu = String(body.ghiChu ?? '').trim();
  if (ghiChu.length > DO_DAI_GHI_CHU_TOI_DA) {
    throw taoLoiNghiepVu(400, 'GHI_CHU_QUA_DAI', 'Ghi chú tối đa 500 ký tự!');
  }
  return {
    khoaYeuCau: khoaYeuCau.toLowerCase(),
    maXe: docMaDuong(body.maXe, 'Mã xe'),
    ngayThuTien: body.ngayThuTien,
    soTienThu,
    emailApDung: docEmail(body),
    ghiChu: ghiChu || null,
  };
};

const thuTienController = {
  // GET /api/v1/phieu-thu-tien/xe?bienSo=51A-123.45
  async timXe(req, res, next) {
    try {
      const bienSo = String(req.query.bienSo || '').trim();
      if (!bienSo) {
        throw taoLoiNghiepVu(400, 'THIEU_BIEN_SO', 'Vui lòng nhập biển số xe cần thu tiền!');
      }
      const data = await thuTienService.timXeTheoBienSo(bienSo);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/v1/phieu-thu-tien/xe/:maXe
  async layThongTinXe(req, res, next) {
    try {
      const data = await thuTienService.layThongTinThuTien(docMaDuong(req.params.maXe, 'Mã xe'));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/v1/phieu-thu-tien/:maPhieuThu
  async layPhieuThu(req, res, next) {
    try {
      const maPhieuThu = docMaDuong(req.params.maPhieuThu, 'Mã phiếu thu');
      const data = await thuTienService.layPhieuThu(maPhieuThu);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/v1/phieu-thu-tien
  async lapPhieuThu(req, res, next) {
    try {
      const body = req.body || {};
      let duLieu;
      try {
        duLieu = docDuLieuPhieuThu(body);
      } catch (loiDauVao) {
        // Spec 8.3: yêu cầu bị từ chối cũng được ghi nhật ký (cắt ngắn để không lưu dữ liệu rác).
        const rutGon = (giaTri) => String(giaTri ?? '').slice(0, 30);
        await thuTienService.ghiNhatKyThatBai(
          req.user.maTK,
          {
            maXe: rutGon(body.maXe),
            ngayThuTien: rutGon(body.ngayThuTien),
            soTienThu: rutGon(body.soTienThu),
          },
          loiDauVao
        );
        throw loiDauVao;
      }
      const { phieuThu, laGuiLap } = await thuTienService.lapPhieuThu(req.user, duLieu);
      res.status(laGuiLap ? 200 : 201).json({
        success: true,
        message: laGuiLap
          ? 'Phiếu thu này đã được ghi sổ trước đó. Hiển thị lại kết quả đã lưu.'
          : 'Lập phiếu thu tiền thành công!',
        data: { ...phieuThu, laGuiLap },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = thuTienController;
