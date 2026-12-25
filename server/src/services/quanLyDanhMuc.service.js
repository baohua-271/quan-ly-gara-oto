const quanLyDanhMucRepo = require('../repositories/quanLyDanhMuc.repo');
const { thucHienCapNhat, thucHienGhiSo } = require('./ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay, dinhDangNgaySql } = require('../utils/ngayNghiepVu');

const SQL_TRUNG_KHOA = [2601, 2627];

/** Mỗi danh mục: bảng, tên hiển thị và cách đọc một dòng để so sánh, ghi nhật ký. */
const HIEU_XE = {
  bang: 'HIEU_XE',
  ten: 'hiệu xe',
  doc: (d) => ({ tenHieuXe: d.TenHieuXe, trangThai: d.TrangThaiHoatDong }),
};
const VAT_TU = {
  bang: 'VAT_TU_PHU_TUNG',
  ten: 'vật tư',
  doc: (d) => ({
    tenVatTu: d.TenVatTu,
    donViTinh: d.DonViTinh,
    donGiaHienHanh: Number(d.DonGiaHienHanh),
    trangThai: d.TrangThaiHoatDong,
  }),
};
const TIEN_CONG = {
  bang: 'TIEN_CONG',
  ten: 'loại tiền công',
  doc: (d) => ({
    tenLoaiTienCong: d.TenLoaiTienCong,
    donGiaTienCong: Number(d.DonGiaTienCong),
    trangThai: d.TrangThaiHoatDong,
  }),
};

const baoTrungTen = (ten) => (err) => {
  if (!SQL_TRUNG_KHOA.includes(err.number)) throw err;
  throw taoLoiNghiepVu(400, 'TEN_DA_TON_TAI', `Tên ${ten} đã tồn tại!`);
};

/**
 * Thêm (ma = null) hoặc cập nhật một dòng danh mục, kèm nhật ký giá trị trước và sau.
 * Trường không gửi lên thì giữ giá trị cũ; ngừng dùng là đổi trạng thái, không xóa dòng.
 */
const capNhatDanhMuc = (danhMuc, nguoiDung, ma, thayDoi) => {
  const { bang, ten, doc } = danhMuc;
  const yeuCau = {
    maTK: nguoiDung.maTK,
    thaoTac: `${ma === null ? 'THEM' : 'CAP_NHAT'}_${bang}`,
    doiTuong: bang,
    tomTat: { ma, ...thayDoi },
  };
  return thucHienCapNhat(yeuCau, async (transaction) => {
    if (ma === null) {
      const maMoi = await quanLyDanhMucRepo
        .them(transaction, bang, thayDoi)
        .catch(baoTrungTen(ten));
      return { ma: maMoi, giaTriTruoc: null, giaTriSau: thayDoi };
    }
    const dongCu = await quanLyDanhMucRepo.khoaDong(transaction, bang, ma);
    if (!dongCu) throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY', `Không tìm thấy ${ten}!`);
    const giaTriTruoc = doc(dongCu);
    const giaTriSau = { ...giaTriTruoc, ...thayDoi };
    await quanLyDanhMucRepo
      .capNhatThongTin(transaction, bang, ma, giaTriSau)
      .catch(baoTrungTen(ten));
    return { ma, giaTriTruoc, giaTriSau };
  });
};

const ghiPhieuNhap = async (transaction, duLieu) => {
  const vatTu = await quanLyDanhMucRepo.khoaDong(transaction, VAT_TU.bang, duLieu.maVatTu);
  if (!vatTu) {
    throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY', 'Không tìm thấy vật tư trong danh mục!');
  }
  const ngayChot = dinhDangNgaySql(vatTu.NgayChotTon);
  if (duLieu.ngayNhap < ngayChot) {
    throw taoLoiNghiepVu(
      400,
      'NGAY_NHAP_TRUOC_MOC',
      `Ngày nhập (${duLieu.ngayNhap}) không được trước ngày chốt tồn (${ngayChot})!`
    );
  }
  const ma = await quanLyDanhMucRepo.ghiNhanNhapKho(transaction, duLieu);
  await quanLyDanhMucRepo.capNhatTonKho(transaction, duLieu.maVatTu, duLieu.soLuongNhap);
  return {
    ma,
    giaTriTruoc: { maVatTu: duLieu.maVatTu, soLuongTon: vatTu.SoLuongTon },
    giaTriSau: { ...duLieu, soLuongTon: vatTu.SoLuongTon + duLieu.soLuongNhap },
  };
};

const quanLyDanhMucService = {
  layTatCa: () => quanLyDanhMucRepo.layTatCa(),

  capNhatHieuXe: (nguoiDung, ma, thayDoi) => capNhatDanhMuc(HIEU_XE, nguoiDung, ma, thayDoi),
  capNhatVatTu: (nguoiDung, ma, thayDoi) => capNhatDanhMuc(VAT_TU, nguoiDung, ma, thayDoi),
  capNhatTienCong: (nguoiDung, ma, thayDoi) => capNhatDanhMuc(TIEN_CONG, nguoiDung, ma, thayDoi),

  /**
   * FN-06 · capNhatThamSo(): chỉ ghi khi phiên bản người dùng đang xem còn là bản mới nhất.
   * @throws 404 KHONG_TIM_THAY | 409 PHIEN_BAN_DA_THAY_DOI
   */
  capNhatThamSo(nguoiDung, { tenThamSo, giaTri, phienBan }) {
    const yeuCau = {
      maTK: nguoiDung.maTK,
      thaoTac: 'CAP_NHAT_THAM_SO',
      doiTuong: 'THAM_SO',
      tomTat: { tenThamSo, giaTri },
    };
    return thucHienCapNhat(yeuCau, async (transaction) => {
      const thamSo = await quanLyDanhMucRepo.khoaThamSo(transaction, tenThamSo);
      if (!thamSo) throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY', 'Không tìm thấy tham số!');
      if (thamSo.PhienBan !== phienBan) {
        throw taoLoiNghiepVu(
          409,
          'PHIEN_BAN_DA_THAY_DOI',
          `Tham số vừa được người khác đổi thành ${thamSo.GiaTri}. Vui lòng xem lại rồi lưu!`
        );
      }
      await quanLyDanhMucRepo.capNhatGiaTri(transaction, tenThamSo, giaTri);
      return { ma: tenThamSo, giaTriTruoc: { giaTri: thamSo.GiaTri }, giaTriSau: { giaTri } };
    });
  },

  /** FN-06 · nhapKhoVatTu(): ghi phiếu nhập và cộng tồn trong một giao dịch, giữ nguyên giá bán. */
  async nhapKhoVatTu(nguoiDung, duLieu) {
    const { khoaYeuCau, ...noiDung } = duLieu;
    if (noiDung.ngayNhap > layNgayHomNay()) {
      throw taoLoiNghiepVu(400, 'NGAY_TRONG_TUONG_LAI', 'Ngày nhập kho không được ở tương lai!');
    }
    const yeuCau = {
      maTK: nguoiDung.maTK,
      thaoTac: 'NHAP_KHO',
      doiTuong: 'PHIEU_NHAP_VAT_TU',
      khoaYeuCau,
      noiDung,
      tomTat: noiDung,
    };
    return thucHienGhiSo(yeuCau, (transaction) => ghiPhieuNhap(transaction, noiDung));
  },
};

module.exports = quanLyDanhMucService;
