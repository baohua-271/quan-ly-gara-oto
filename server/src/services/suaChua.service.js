const suaChuaRepo = require('../repositories/suaChua.repo');
const { thucHienGhiSo, thucHienCapNhat } = require('./ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay, dinhDangNgaySql } = require('../utils/ngayNghiepVu');
const { layKhoaSoKhopBienSo } = require('../utils/bienSo');

/** Tiền dòng = Số lượng × Đơn giá vật tư + Tiền công (tiền công chỉ cộng một lần cho dòng). */
const tinhThanhTienDong = (dong) => dong.soLuong * dong.donGiaApDung + dong.tienCongApDung;

const tinhTongTien = (chiTiet) => chiTiet.reduce((tong, dong) => tong + tinhThanhTienDong(dong), 0);

/** Gom số lượng theo mã vật tư, trả Map đã sắp mã tăng dần để khóa đúng thứ tự. */
const gomSoLuongVatTu = (chiTiet) => {
  const tong = new Map();
  chiTiet
    .filter((dong) => dong.maVatTu !== null)
    .sort((a, b) => a.maVatTu - b.maVatTu)
    .forEach((dong) => tong.set(dong.maVatTu, (tong.get(dong.maVatTu) || 0) + dong.soLuong));
  return tong;
};

const kiemTraNgaySua = (ngaySuaChua, luot) => {
  if (ngaySuaChua > layNgayHomNay()) {
    throw taoLoiNghiepVu(400, 'NGAY_TRONG_TUONG_LAI', 'Ngày sửa chữa không được ở tương lai!');
  }
  const ngayTiepNhan = dinhDangNgaySql(luot.NgayTiepNhan);
  if (ngaySuaChua < ngayTiepNhan) {
    throw taoLoiNghiepVu(
      400,
      'NGAY_SUA_TRUOC_NGAY_NHAN',
      `Ngày sửa chữa không được trước ngày tiếp nhận (${ngayTiepNhan})!`
    );
  }
  if (ngaySuaChua < dinhDangNgaySql(luot.NgayChotNo)) {
    throw taoLoiNghiepVu(400, 'NGAY_SUA_TRUOC_MOC', 'Ngày sửa chữa trước ngày chốt nợ của xe!');
  }
};

const loiDanhMuc = (ten) =>
  taoLoiNghiepVu(400, 'DANH_MUC_KHONG_HOP_LE', `${ten} không có hoặc đã ngừng sử dụng!`);

const loiGiaThayDoi = (ten) =>
  taoLoiNghiepVu(
    409,
    'GIA_DA_THAY_DOI',
    `Giá của "${ten}" vừa thay đổi. Vui lòng xem lại giá mới và xác nhận lại!`
  );

/**
 * Kiểm tra từng vật tư trên tổng số lượng của cả phiếu.
 * @param {Map<number, object>} danhMuc Dòng VAT_TU_PHU_TUNG đã khóa, theo mã
 * @throws 400 DANH_MUC_KHONG_HOP_LE | 400 NGAY_SUA_TRUOC_MOC | 409 KHONG_DU_TON_KHO
 */
const kiemTraTonKho = (tongSoLuong, danhMuc, ngaySuaChua) => {
  tongSoLuong.forEach((canDung, maVatTu) => {
    const vatTu = danhMuc.get(maVatTu);
    if (!vatTu?.TrangThaiHoatDong) throw loiDanhMuc(vatTu?.TenVatTu || `Vật tư mã ${maVatTu}`);
    if (ngaySuaChua < dinhDangNgaySql(vatTu.NgayChotTon)) {
      throw taoLoiNghiepVu(
        400,
        'NGAY_SUA_TRUOC_MOC',
        `Ngày sửa chữa trước ngày chốt tồn của "${vatTu.TenVatTu}"!`
      );
    }
    if (canDung > vatTu.SoLuongTon) {
      throw taoLoiNghiepVu(
        409,
        'KHONG_DU_TON_KHO',
        `"${vatTu.TenVatTu}" cần ${canDung} nhưng kho chỉ còn ${vatTu.SoLuongTon}!`
      );
    }
  });
};

/** Giá người dùng nhìn thấy phải còn đúng tại thời điểm ghi sổ. */
const kiemTraGia = (chiTiet, vatTuTheoMa, tienCongTheoMa) => {
  chiTiet.forEach((dong) => {
    const vatTu = vatTuTheoMa.get(dong.maVatTu);
    if (vatTu && Number(vatTu.DonGiaHienHanh) !== dong.donGiaApDung) {
      throw loiGiaThayDoi(vatTu.TenVatTu);
    }
    const tienCong = tienCongTheoMa.get(dong.maTienCong);
    if (!tienCong?.TrangThaiHoatDong) {
      throw loiDanhMuc(tienCong?.TenLoaiTienCong || `Tiền công mã ${dong.maTienCong}`);
    }
    if (Number(tienCong.DonGiaTienCong) !== dong.tienCongApDung) {
      throw loiGiaThayDoi(tienCong.TenLoaiTienCong);
    }
  });
};

const khoaVaKiemTraDanhMuc = async (transaction, { chiTiet, ngaySuaChua }) => {
  const tongSoLuong = gomSoLuongVatTu(chiTiet);
  const vatTu = await suaChuaRepo.khoaVatTu(transaction, [...tongSoLuong.keys()]);
  const vatTuTheoMa = new Map(vatTu.map((v) => [v.MaVatTu, v]));
  kiemTraTonKho(tongSoLuong, vatTuTheoMa, ngaySuaChua);

  const maTienCong = [...new Set(chiTiet.map((dong) => dong.maTienCong))].sort((a, b) => a - b);
  const tienCong = await suaChuaRepo.khoaTienCong(transaction, maTienCong);
  kiemTraGia(chiTiet, vatTuTheoMa, new Map(tienCong.map((t) => [t.MaTienCong, t])));
  return tongSoLuong;
};

/** Cộng tiền phiếu vào nợ của xe và trừ tồn từng vật tư, theo thứ tự mã đã khóa. */
const capNhatCongNoVaTonKho = async (transaction, { maXe, tongTien, tongSoLuong }) => {
  await suaChuaRepo.congNo(transaction, maXe, tongTien);
  for (const [maVatTu, soLuong] of tongSoLuong) {
    await suaChuaRepo.capNhatTonKho(transaction, maVatTu, -soLuong);
  }
};

/** Vòng đời lượt sửa: Chờ sửa → Đang sửa (đã có phiếu) → Hoàn tất (đã xác nhận). Spec 5.3. */
const kiemTraTrangThai = ({ SoPhieu, IsHoanTat }) => {
  if (IsHoanTat) return 'HoanTat';
  return SoPhieu > 0 ? 'DangSua' : 'ChoSua';
};

/** Khóa hồ sơ xe rồi đọc trạng thái, nên lập phiếu và xác nhận hoàn tất được xét lần lượt. */
const khoaLuotChuaHoanTat = async (transaction, maTiepNhan) => {
  const luot = await suaChuaRepo.khoaXeTheoLuot(transaction, maTiepNhan);
  if (!luot) throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY_LUOT', 'Không tìm thấy lượt tiếp nhận!');
  const trangThai = kiemTraTrangThai(await suaChuaRepo.layTrangThaiLuot(transaction, maTiepNhan));
  if (trangThai === 'HoanTat') {
    throw taoLoiNghiepVu(409, 'LUOT_DA_HOAN_TAT', 'Lượt sửa này đã được xác nhận hoàn tất!');
  }
  return { luot, trangThai };
};

const ghiPhieu = async (transaction, duLieu) => {
  const { luot } = await khoaLuotChuaHoanTat(transaction, duLieu.maTiepNhan);
  kiemTraNgaySua(duLieu.ngaySuaChua, luot);
  const tongSoLuong = await khoaVaKiemTraDanhMuc(transaction, duLieu);

  const tongTien = tinhTongTien(duLieu.chiTiet);
  const noTruoc = Number(luot.TienNo);
  if (!Number.isSafeInteger(tongTien) || !Number.isSafeInteger(noTruoc + tongTien)) {
    throw taoLoiNghiepVu(400, 'SO_TIEN_QUA_LON', 'Tổng tiền vượt giới hạn lưu trữ!');
  }
  const ma = await suaChuaRepo.themPhieu(transaction, {
    ...duLieu,
    maHieuXe: luot.MaHieuXe,
    tenHieuXe: luot.TenHieuXe,
    bienSo: luot.BienSo,
    chuXe: luot.TenChuXe,
    tongTien,
  });
  for (const dong of duLieu.chiTiet) await suaChuaRepo.themChiTiet(transaction, ma, dong);
  await capNhatCongNoVaTonKho(transaction, { maXe: luot.MaXe, tongTien, tongSoLuong });
  return {
    ma,
    giaTriTruoc: { maXe: Number(luot.MaXe), tienNo: noTruoc },
    giaTriSau: {
      maXe: Number(luot.MaXe),
      tienNo: noTruoc + tongTien,
      tongTien,
      vatTuDaXuat: Object.fromEntries(tongSoLuong),
    },
  };
};

const anhXaChiTiet = (dong) => ({
  maCTPSC: Number(dong.MaCTPSC),
  noiDung: dong.NoiDung,
  maVatTu: dong.MaVatTu,
  tenVatTu: dong.TenVatTu,
  donViTinh: dong.DonViTinh,
  soLuong: dong.SoLuong,
  donGiaApDung: Number(dong.DonGiaApDung),
  tenTienCong: dong.TenLoaiTienCong,
  tienCongApDung: Number(dong.TienCongApDung),
  thanhTien: Number(dong.ThanhTien),
});

const suaChuaService = {
  tinhThanhTienDong,
  tinhTongTien,
  gomSoLuongVatTu,
  kiemTraTonKho,
  kiemTraGia,
  kiemTraTrangThai,

  async layLuotTiepNhan(bienSo) {
    const danhSach = await suaChuaRepo.layLuotTiepNhan(layKhoaSoKhopBienSo(bienSo));
    return danhSach.map((dong) => ({
      maTiepNhan: Number(dong.MaTiepNhan),
      ngayTiepNhan: dinhDangNgaySql(dong.NgayTiepNhan),
      ghiChu: dong.GhiChu,
      bienSo: dong.BienSo,
      tenChuXe: dong.TenChuXe,
      tenHieuXe: dong.TenHieuXe,
      tienNo: Number(dong.TienNo),
      soPhieu: dong.SoPhieu,
      trangThai: kiemTraTrangThai(dong),
    }));
  },

  async layDanhMuc() {
    const { vatTu, tienCong } = await suaChuaRepo.layDanhMuc();
    return {
      vatTu: vatTu.map((v) => ({
        maVatTu: v.MaVatTu,
        tenVatTu: v.TenVatTu,
        donViTinh: v.DonViTinh,
        donGia: Number(v.DonGiaHienHanh),
        soLuongTon: v.SoLuongTon,
      })),
      tienCong: tienCong.map((t) => ({
        maTienCong: t.MaTienCong,
        tenTienCong: t.TenLoaiTienCong,
        donGia: Number(t.DonGiaTienCong),
      })),
    };
  },

  async layPhieuTheoLuot(maTiepNhan) {
    const danhSach = await suaChuaRepo.layPhieuTheoLuot(maTiepNhan);
    return danhSach.map((p) => ({
      maPhieuSuaChua: Number(p.MaPhieuSuaChua),
      ngaySuaChua: dinhDangNgaySql(p.NgaySuaChua),
      tongTien: Number(p.TongTien),
    }));
  },

  async layPhieu(maPhieu) {
    const ketQua = await suaChuaRepo.layPhieuTheoMa(maPhieu);
    if (!ketQua)
      throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY_PHIEU', 'Không tìm thấy phiếu sửa chữa!');
    const { phieu, chiTiet } = ketQua;
    return {
      maPhieuSuaChua: Number(phieu.MaPhieuSuaChua),
      maTiepNhan: Number(phieu.MaTiepNhan),
      ngaySuaChua: dinhDangNgaySql(phieu.NgaySuaChua),
      bienSoApDung: phieu.BienSoApDung,
      chuXeApDung: phieu.ChuXeApDung,
      tenHieuXeApDung: phieu.TenHieuXeApDung,
      tongTien: Number(phieu.TongTien),
      ghiChu: phieu.GhiChu,
      chiTiet: chiTiet.map(anhXaChiTiet),
    };
  },

  /**
   * FN-02 · lapPhieuSuaChua(): ghi phiếu và chi tiết, cộng nợ, trừ tồn, ghi nhật ký trong MỘT giao dịch.
   * @param {{maTK:number}} nguoiDung
   * @param {{khoaYeuCau:string, maTiepNhan:number, ngaySuaChua:string, ghiChu:string|null,
   *          chiTiet:object[]}} duLieu Đã được controller kiểm tra định dạng
   * @returns {Promise<{phieu:object, isGuiLap:boolean}>}
   */
  async lapPhieuSuaChua(nguoiDung, duLieu) {
    const { khoaYeuCau, ...noiDung } = duLieu;
    const yeuCau = {
      maTK: nguoiDung.maTK,
      thaoTac: 'LAP_PHIEU_SUA',
      doiTuong: 'PHIEU_SUA_CHUA',
      khoaYeuCau,
      noiDung,
      tomTat: { maTiepNhan: duLieu.maTiepNhan, soDong: duLieu.chiTiet.length },
    };
    const { ma, isGuiLap } = await thucHienGhiSo(yeuCau, (gd) => ghiPhieu(gd, duLieu));
    return { phieu: await suaChuaService.layPhieu(ma), isGuiLap };
  },

  /**
   * FN-02 · xacNhanHoanTat(): kết thúc lượt sửa, sau đó không lập thêm phiếu cho lượt này.
   * @throws 404 KHONG_TIM_THAY_LUOT | 409 LUOT_DA_HOAN_TAT | 409 CHUA_CO_PHIEU
   */
  xacNhanHoanTat(nguoiDung, maTiepNhan) {
    const yeuCau = {
      maTK: nguoiDung.maTK,
      thaoTac: 'HOAN_TAT_SUA_CHUA',
      doiTuong: 'TIEP_NHAN_XE',
      tomTat: { maTiepNhan },
    };
    return thucHienCapNhat(yeuCau, async (transaction) => {
      const { trangThai } = await khoaLuotChuaHoanTat(transaction, maTiepNhan);
      if (trangThai === 'ChoSua') {
        throw taoLoiNghiepVu(409, 'CHUA_CO_PHIEU', 'Lượt này chưa có phiếu sửa chữa nào!');
      }
      await suaChuaRepo.themHoanTat(transaction, maTiepNhan, nguoiDung.maTK);
      return { ma: maTiepNhan, giaTriTruoc: { trangThai }, giaTriSau: { trangThai: 'HoanTat' } };
    });
  },
};

module.exports = suaChuaService;
