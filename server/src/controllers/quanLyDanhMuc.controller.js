const quanLyDanhMucService = require('../services/quanLyDanhMuc.service');
const { docHoacTuChoi } = require('../services/ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay } = require('../utils/ngayNghiepVu');
const { docMa, docSoKhongAm, docChuoi, docNgay, docKhoaYeuCau } = require('../utils/kiemTraDauVao');

const SO_LUONG_TOI_DA = 1000000;

const docTen = (ten, toiDa) => (giaTri) => docChuoi(giaTri, ten, { toiDa, batBuoc: true });
const docGia = (ten) => (giaTri) => docSoKhongAm(giaTri, ten);
const docTrangThai = (giaTri) => {
  if (typeof giaTri !== 'boolean') {
    throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', 'Trạng thái không hợp lệ!');
  }
  return giaTri;
};
const docSoLuong = (giaTri, ten) => {
  const soLuong = docSoKhongAm(giaTri, ten);
  if (soLuong > SO_LUONG_TOI_DA) {
    throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', `${ten} quá lớn!`);
  }
  return soLuong;
};

const TRUONG_HIEU_XE = { tenHieuXe: docTen('Tên hiệu xe', 50) };
const TRUONG_TIEN_CONG = {
  tenLoaiTienCong: docTen('Tên loại tiền công', 100),
  donGiaTienCong: docGia('Đơn giá tiền công'),
};
const TRUONG_VAT_TU = {
  tenVatTu: docTen('Tên vật tư', 100),
  donViTinh: docTen('Đơn vị tính', 20),
  donGiaHienHanh: docGia('Đơn giá vật tư'),
};

const docSoDuMoDau = (body) => {
  const tonDauKy = docSoLuong(body.tonDauKy ?? 0, 'Tồn đầu kỳ');
  return {
    ngayChotTon: docNgay(body.ngayChotTon || layNgayHomNay(), 'Ngày chốt tồn'),
    tonDauKy,
    soLuongTon: tonDauKy,
  };
};

/** Thêm mới thì bắt buộc đủ trường; cập nhật thì chỉ đọc các trường có gửi lên. */
const docThayDoi = (truong, body, isThemMoi) => {
  const cacTruong = isThemMoi ? truong : { ...truong, trangThai: docTrangThai };
  const thayDoi = Object.fromEntries(
    Object.entries(cacTruong)
      .filter(([ten]) => isThemMoi || body[ten] !== undefined)
      .map(([ten, doc]) => [ten, doc(body[ten])])
  );
  if (!Object.keys(thayDoi).length) {
    throw taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', 'Không có nội dung cần cập nhật!');
  }
  return thayDoi;
};

/** Tạo handler thêm (POST) và cập nhật (PATCH /:id) cho một danh mục. */
const taoHandler = ({ doiTuong, ten, truong, docThem, capNhat }) => {
  return async (req, res, next) => {
    try {
      const isThemMoi = req.params.id === undefined;
      const body = req.body || {};
      const yeuCau = {
        maTK: req.user.maTK,
        thaoTac: `${isThemMoi ? 'THEM' : 'CAP_NHAT'}_${doiTuong}`,
        doiTuong,
        tomTat: Object.fromEntries(
          ['trangThai', ...Object.keys(truong)]
            .filter((tenTruong) => body[tenTruong] !== undefined)
            .map((tenTruong) => [tenTruong, body[tenTruong]])
            .concat([['ma', req.params.id ?? null]])
        ),
      };
      const { ma, thayDoi } = await docHoacTuChoi(yeuCau, () => ({
        ma: isThemMoi ? null : docMa(req.params.id, 'Mã'),
        thayDoi: {
          ...docThayDoi(truong, body, isThemMoi),
          ...(isThemMoi && docThem ? docThem(body) : {}),
        },
      }));
      const maKetQua = await capNhat(req.user, ma, thayDoi);
      res.status(isThemMoi ? 201 : 200).json({
        success: true,
        message: `Đã ${isThemMoi ? 'thêm' : 'cập nhật'} ${ten}!`,
        data: { ma: maKetQua },
      });
    } catch (err) {
      next(err);
    }
  };
};

const docThamSo = (body) => {
  const phienBan = docChuoi(body.phienBan, 'Phiên bản tham số', { toiDa: 18, batBuoc: true });
  return {
    tenThamSo: docChuoi(body.tenThamSo, 'Tên tham số', { toiDa: 50, batBuoc: true }),
    giaTri: docMa(docSoLuong(body.giaTri, 'Giá trị tham số'), 'Giá trị tham số'),
    phienBan,
  };
};

const docPhieuNhap = (body) => ({
  khoaYeuCau: docKhoaYeuCau(body.khoaYeuCau),
  maVatTu: docMa(body.maVatTu, 'Vật tư'),
  ngayNhap: docNgay(body.ngayNhap || layNgayHomNay(), 'Ngày nhập kho'),
  soLuongNhap: docMa(docSoLuong(body.soLuongNhap, 'Số lượng nhập'), 'Số lượng nhập'),
  donGiaNhap: docSoKhongAm(body.donGiaNhap, 'Đơn giá nhập'),
  ghiChu: docChuoi(body.ghiChu, 'Ghi chú', { toiDa: 500 }),
});

const quanLyDanhMucController = {
  // GET /api/v1/quy-dinh
  async layTatCa(req, res, next) {
    try {
      res.json({ success: true, data: await quanLyDanhMucService.layTatCa() });
    } catch (err) {
      next(err);
    }
  },

  // POST /quy-dinh/hieu-xe, PATCH /quy-dinh/hieu-xe/:id
  capNhatHieuXe: taoHandler({
    doiTuong: 'HIEU_XE',
    ten: 'hiệu xe',
    truong: TRUONG_HIEU_XE,
    capNhat: quanLyDanhMucService.capNhatHieuXe,
  }),

  // POST /quy-dinh/vat-tu, PATCH /quy-dinh/vat-tu/:id
  capNhatVatTu: taoHandler({
    doiTuong: 'VAT_TU_PHU_TUNG',
    ten: 'vật tư',
    truong: TRUONG_VAT_TU,
    docThem: docSoDuMoDau,
    capNhat: quanLyDanhMucService.capNhatVatTu,
  }),

  // POST /quy-dinh/tien-cong, PATCH /quy-dinh/tien-cong/:id
  capNhatTienCong: taoHandler({
    doiTuong: 'TIEN_CONG',
    ten: 'loại tiền công',
    truong: TRUONG_TIEN_CONG,
    capNhat: quanLyDanhMucService.capNhatTienCong,
  }),

  // PUT /api/v1/quy-dinh/tham-so
  async capNhatThamSo(req, res, next) {
    try {
      const body = req.body || {};
      const yeuCau = {
        maTK: req.user.maTK,
        thaoTac: 'CAP_NHAT_THAM_SO',
        doiTuong: 'THAM_SO',
        tomTat: { tenThamSo: body.tenThamSo, giaTri: body.giaTri },
      };
      const duLieu = await docHoacTuChoi(yeuCau, () => docThamSo(body));
      await quanLyDanhMucService.capNhatThamSo(req.user, duLieu);
      res.json({ success: true, message: 'Cập nhật tham số quy định thành công!' });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/v1/quy-dinh/vat-tu/nhap-kho
  async nhapKhoVatTu(req, res, next) {
    try {
      const body = req.body || {};
      const yeuCau = {
        maTK: req.user.maTK,
        thaoTac: 'NHAP_KHO',
        doiTuong: 'PHIEU_NHAP_VAT_TU',
        tomTat: { maVatTu: body.maVatTu, ngayNhap: body.ngayNhap, soLuongNhap: body.soLuongNhap },
      };
      const duLieu = await docHoacTuChoi(yeuCau, () => docPhieuNhap(body));
      const { ma, isGuiLap } = await quanLyDanhMucService.nhapKhoVatTu(req.user, duLieu);
      res.status(isGuiLap ? 200 : 201).json({
        success: true,
        message: isGuiLap
          ? 'Phiếu nhập này đã được ghi trước đó.'
          : 'Ghi phiếu nhập kho và cộng tồn thành công!',
        data: { maPhieuNhap: ma, isGuiLap },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = quanLyDanhMucController;
