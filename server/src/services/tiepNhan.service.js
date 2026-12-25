const tiepNhanRepo = require('../repositories/tiepNhan.repo');
const { thucHienGhiSo } = require('./ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay, dinhDangNgaySql } = require('../utils/ngayNghiepVu');
const { layKhoaSoKhopBienSo, dinhDangBienSoLuu } = require('../utils/bienSo');

const anhXaXe = (dong) => ({
  maXe: Number(dong.MaXe),
  bienSo: dong.BienSo,
  maHieuXe: dong.MaHieuXe,
  tenHieuXe: dong.TenHieuXe,
  tenChuXe: dong.TenChuXe,
  dienThoai: dong.DienThoai,
  diaChi: dong.DiaChi,
  email: dong.Email,
  tienNo: Number(dong.TienNo),
});

const anhXaLuot = (dong) => ({
  maTiepNhan: Number(dong.MaTiepNhan),
  ngayTiepNhan: dinhDangNgaySql(dong.NgayTiepNhan),
  ghiChu: dong.GhiChu,
  ...anhXaXe(dong),
});

/**
 * QĐ1: mỗi xe tối đa một lượt mỗi ngày và tổng số lượt trong ngày không vượt trần.
 * @throws 409 XE_DA_TIEP_NHAN_TRONG_NGAY | 409 VUOT_GIOI_HAN_TIEP_NHAN
 */
const kiemTraGioiHanNgay = ({ soLuot, soLuotCuaXe, gioiHan }) => {
  if (soLuotCuaXe > 0) {
    throw taoLoiNghiepVu(
      409,
      'XE_DA_TIEP_NHAN_TRONG_NGAY',
      'Xe này đã được tiếp nhận trong ngày đã chọn!'
    );
  }
  if (soLuot >= gioiHan) {
    throw taoLoiNghiepVu(
      409,
      'VUOT_GIOI_HAN_TIEP_NHAN',
      `Đã nhận ${soLuot} xe trong ngày, đạt giới hạn ${gioiHan} xe/ngày (QĐ1)!`,
      { soLuot, gioiHan }
    );
  }
};

/** Hiệu xe đã ngừng dùng chỉ được giữ lại khi hồ sơ cũ đang mang đúng hiệu đó. */
const kiemTraHieuXe = async (transaction, maHieuXe, xeCu) => {
  const hieuXe = await tiepNhanRepo.layTrangThaiHieuXe(transaction, maHieuXe);
  if (!hieuXe || (!hieuXe.TrangThaiHoatDong && xeCu?.MaHieuXe !== maHieuXe)) {
    throw taoLoiNghiepVu(400, 'HIEU_XE_KHONG_HOP_LE', 'Hiệu xe không có hoặc đã ngừng sử dụng!');
  }
};

const luuHoSo = async (transaction, xeCu, duLieu) => {
  if (!xeCu) {
    const xeMoi = { ...duLieu.xe, bienSo: dinhDangBienSoLuu(duLieu.xe.bienSo) };
    return tiepNhanRepo.themHoSoXe(transaction, xeMoi, duLieu.ngayTiepNhan);
  }
  await tiepNhanRepo.capNhatThongTinChuXe(transaction, xeCu.MaXe, duLieu.xe);
  return Number(xeCu.MaXe);
};

const ghiTiepNhan = async (transaction, duLieu) => {
  const { ngayTiepNhan, xe, ghiChu } = duLieu;
  const gioiHan = await tiepNhanRepo.khoaGioiHanNgay(transaction);
  if (!gioiHan) {
    throw taoLoiNghiepVu(500, 'THIEU_THAM_SO', 'Chưa cấu hình giới hạn xe tiếp nhận mỗi ngày!');
  }
  const xeCu = await tiepNhanRepo.khoaXeTheoBienSo(transaction, layKhoaSoKhopBienSo(xe.bienSo));
  await kiemTraHieuXe(transaction, xe.maHieuXe, xeCu);
  const dem = await tiepNhanRepo.demLuotTrongNgay(transaction, ngayTiepNhan, xeCu?.MaXe ?? 0);
  kiemTraGioiHanNgay({ soLuot: dem.SoLuot, soLuotCuaXe: dem.SoLuotCuaXe, gioiHan });

  const maXe = await luuHoSo(transaction, xeCu, duLieu);
  const ma = await tiepNhanRepo.themLuotTiepNhan(transaction, { maXe, ngayTiepNhan, ghiChu });
  return {
    ma,
    giaTriTruoc: xeCu ? anhXaXe(xeCu) : null,
    giaTriSau: { ...xe, maXe, ngayTiepNhan, isHoSoMoi: !xeCu },
  };
};

const tiepNhanService = {
  kiemTraGioiHanNgay,

  /** Dữ liệu mở màn hình BM1: hiệu xe đang dùng, trần hiện hành và các lượt trong ngày. */
  async layThongTinNgay(ngay) {
    const [hieuXe, gioiHan, danhSach] = await Promise.all([
      tiepNhanRepo.layHieuXeDangDung(),
      tiepNhanRepo.layGioiHanNgay(),
      tiepNhanRepo.layLuotTheoNgay(ngay),
    ]);
    return {
      ngay,
      gioiHan,
      soLuot: danhSach.length,
      hieuXe: hieuXe.map((h) => ({ maHieuXe: h.MaHieuXe, tenHieuXe: h.TenHieuXe })),
      danhSach: danhSach.map(anhXaLuot),
    };
  },

  async timHoSoTheoBienSo(bienSo) {
    const xe = await tiepNhanRepo.timHoSoTheoBienSo(layKhoaSoKhopBienSo(bienSo));
    return xe ? anhXaXe(xe) : null;
  },

  /**
   * FN-01 · tiepNhanXe(): dùng lại hoặc tạo hồ sơ xe và ghi lượt tiếp nhận trong MỘT giao dịch.
   * @param {{maTK:number}} nguoiDung
   * @param {{khoaYeuCau:string, ngayTiepNhan:string, ghiChu:string|null, xe:object}} duLieu
   * @returns {Promise<{luot:object, isGuiLap:boolean}>}
   */
  async tiepNhanXe(nguoiDung, duLieu) {
    const { khoaYeuCau, ...noiDung } = duLieu;
    if (duLieu.ngayTiepNhan > layNgayHomNay()) {
      throw taoLoiNghiepVu(400, 'NGAY_TRONG_TUONG_LAI', 'Ngày tiếp nhận không được ở tương lai!');
    }
    const yeuCau = {
      maTK: nguoiDung.maTK,
      thaoTac: 'TIEP_NHAN_XE',
      doiTuong: 'TIEP_NHAN_XE',
      khoaYeuCau,
      noiDung,
      tomTat: { bienSo: duLieu.xe.bienSo, ngayTiepNhan: duLieu.ngayTiepNhan },
    };
    const { ma, isGuiLap } = await thucHienGhiSo(yeuCau, (gd) => ghiTiepNhan(gd, duLieu));
    return { luot: anhXaLuot(await tiepNhanRepo.layLuotTheoMa(ma)), isGuiLap };
  },
};

module.exports = tiepNhanService;
