const suaChuaService = require('../services/suaChua.service');
const { docHoacTuChoi } = require('../services/ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { docMa, docSoKhongAm, docChuoi, docNgay, docKhoaYeuCau } = require('../utils/kiemTraDauVao');

const SO_DONG_TOI_DA = 100;
const SO_LUONG_TOI_DA = 1000000;

/** Dòng có vật tư: số lượng nguyên dương. Dòng chỉ có công: vật tư null, số lượng và giá bằng 0. */
const docDongChiTiet = (dong, chiSo) => {
  const ten = `Dòng ${chiSo + 1}`;
  const coVatTu = dong?.maVatTu !== null && dong?.maVatTu !== undefined && dong?.maVatTu !== '';
  const soLuong = coVatTu ? docMa(dong.soLuong, `${ten}: số lượng`) : 0;
  if (soLuong > SO_LUONG_TOI_DA) {
    throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', `${ten}: số lượng quá lớn!`);
  }
  return {
    noiDung: docChuoi(dong?.noiDung, `${ten}: nội dung`, { toiDa: 255, batBuoc: true }),
    maVatTu: coVatTu ? docMa(dong.maVatTu, `${ten}: vật tư`) : null,
    soLuong,
    donGiaApDung: coVatTu ? docSoKhongAm(dong.donGiaApDung, `${ten}: đơn giá`) : 0,
    maTienCong: docMa(dong?.maTienCong, `${ten}: loại tiền công`),
    tienCongApDung: docSoKhongAm(dong?.tienCongApDung, `${ten}: tiền công`),
  };
};

const docChiTiet = (chiTiet) => {
  if (!Array.isArray(chiTiet) || chiTiet.length === 0) {
    throw taoLoiNghiepVu(400, 'PHIEU_RONG', 'Phiếu sửa chữa phải có ít nhất một dòng công việc!');
  }
  if (chiTiet.length > SO_DONG_TOI_DA) {
    throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', `Phiếu tối đa ${SO_DONG_TOI_DA} dòng!`);
  }
  return chiTiet.map(docDongChiTiet);
};

/** Bọc các API chỉ đọc để không lặp lại try/catch. */
const traVe = (docDuLieu) => async (req, res, next) => {
  try {
    res.json({ success: true, data: await docDuLieu(req) });
  } catch (err) {
    next(err);
  }
};

const suaChuaController = {
  // GET /api/v1/phieu-sua-chua/luot-tiep-nhan?bienSo=
  layLuotTiepNhan: traVe((req) => suaChuaService.layLuotTiepNhan(req.query.bienSo)),
  // GET /api/v1/phieu-sua-chua/danh-muc
  layDanhMuc: traVe(() => suaChuaService.layDanhMuc()),
  // GET /api/v1/phieu-sua-chua?maTiepNhan=
  layPhieuTheoLuot: traVe((req) =>
    suaChuaService.layPhieuTheoLuot(docMa(req.query.maTiepNhan, 'Mã lượt tiếp nhận'))
  ),
  // GET /api/v1/phieu-sua-chua/:maPhieu
  layPhieu: traVe((req) => suaChuaService.layPhieu(docMa(req.params.maPhieu, 'Mã phiếu'))),

  // POST /api/v1/phieu-sua-chua
  async lapPhieuSuaChua(req, res, next) {
    try {
      const body = req.body || {};
      const yeuCau = {
        maTK: req.user.maTK,
        thaoTac: 'LAP_PHIEU_SUA',
        doiTuong: 'PHIEU_SUA_CHUA',
        tomTat: { maTiepNhan: body.maTiepNhan, ngaySuaChua: body.ngaySuaChua },
      };
      const duLieu = await docHoacTuChoi(yeuCau, () => ({
        khoaYeuCau: docKhoaYeuCau(body.khoaYeuCau),
        maTiepNhan: docMa(body.maTiepNhan, 'Lượt tiếp nhận'),
        ngaySuaChua: docNgay(body.ngaySuaChua, 'Ngày sửa chữa'),
        ghiChu: docChuoi(body.ghiChu, 'Ghi chú', { toiDa: 500 }),
        chiTiet: docChiTiet(body.chiTiet),
      }));
      const { phieu, isGuiLap } = await suaChuaService.lapPhieuSuaChua(req.user, duLieu);
      res.status(isGuiLap ? 200 : 201).json({
        success: true,
        message: isGuiLap
          ? 'Phiếu sửa chữa này đã được ghi sổ trước đó. Hiển thị lại kết quả đã lưu.'
          : 'Lập phiếu sửa chữa thành công!',
        data: { ...phieu, isGuiLap },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/v1/phieu-sua-chua/luot-tiep-nhan/:maTiepNhan/hoan-tat
  async xacNhanHoanTat(req, res, next) {
    try {
      const yeuCau = {
        maTK: req.user.maTK,
        thaoTac: 'HOAN_TAT_SUA_CHUA',
        doiTuong: 'TIEP_NHAN_XE',
        tomTat: { maTiepNhan: req.params.maTiepNhan },
      };
      const maTiepNhan = await docHoacTuChoi(yeuCau, () =>
        docMa(req.params.maTiepNhan, 'Lượt tiếp nhận')
      );
      await suaChuaService.xacNhanHoanTat(req.user, maTiepNhan);
      res.json({ success: true, message: 'Đã xác nhận hoàn tất lượt sửa!' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = suaChuaController;
