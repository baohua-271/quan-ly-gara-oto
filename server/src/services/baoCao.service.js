const baoCaoRepo = require('../repositories/baoCao.repo');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay, dinhDangNgaySql } = require('../utils/ngayNghiepVu');

const NAM_NHO_NHAT = 2000;
const TONG_DON_VI_TY_LE = 10000n; // 100,00% = 10000 phần trăm-của-trăm

const dinhDangThang = (nam, thang) => `${nam}-${String(thang).padStart(2, '0')}-01`;

/**
 * Kiểm tra kỳ báo cáo và trả về khoảng [tuNgay, denNgay) – không gồm ngày đầu tháng kế tiếp (Spec 4.1).
 * @throws 400 KY_BAO_CAO_KHONG_HOP_LE | 400 KY_BAO_CAO_TUONG_LAI
 */
const xacDinhKyBaoCao = (thang, nam) => {
  if (
    !Number.isInteger(thang) ||
    thang < 1 ||
    thang > 12 ||
    !Number.isInteger(nam) ||
    nam < NAM_NHO_NHAT
  ) {
    throw taoLoiNghiepVu(400, 'KY_BAO_CAO_KHONG_HOP_LE', 'Tháng hoặc năm báo cáo không hợp lệ!');
  }
  const tuNgay = dinhDangThang(nam, thang);
  const thangHienTai = `${layNgayHomNay().slice(0, 7)}-01`;
  if (tuNgay > thangHienTai) {
    throw taoLoiNghiepVu(
      400,
      'KY_BAO_CAO_TUONG_LAI',
      'Không thể lập báo cáo cho kỳ trong tương lai!'
    );
  }
  const denNgay = thang === 12 ? dinhDangThang(nam + 1, 1) : dinhDangThang(nam, thang + 1);
  return { thang, nam, tuNgay, denNgay };
};

/**
 * Tỷ lệ = Thành tiền ÷ Tổng doanh số × 100%, làm tròn 2 chữ số theo phương pháp phần dư lớn nhất
 * để tổng các dòng luôn đúng 100,00%. Tổng bằng 0 → mọi tỷ lệ 0,00% (tránh chia cho 0).
 * @param {number[]} danhSachThanhTien
 * @returns {number[]} tỷ lệ phần trăm (vd 40 nghĩa là 40,00%)
 */
const phanBoTyLe = (danhSachThanhTien) => {
  const tong = danhSachThanhTien.reduce((acc, giaTri) => acc + BigInt(giaTri), 0n);
  if (tong === 0n) return danhSachThanhTien.map(() => 0);

  const phan = danhSachThanhTien.map((giaTri, viTri) => {
    const tuSo = BigInt(giaTri) * TONG_DON_VI_TY_LE;
    return { viTri, nguyen: tuSo / tong, du: tuSo % tong };
  });
  let conLai = TONG_DON_VI_TY_LE - phan.reduce((acc, p) => acc + p.nguyen, 0n);
  [...phan]
    .sort((a, b) => (b.du > a.du ? 1 : b.du < a.du ? -1 : a.viTri - b.viTri))
    .forEach((p) => {
      if (conLai > 0n) {
        p.nguyen += 1n;
        conLai -= 1n;
      }
    });
  return phan.map((p) => Number(p.nguyen) / 100);
};

/** Tính một dòng BM5.2. Thiếu mốc chốt trong kỳ → báo thiếu dữ liệu, không tự điền 0 (Spec 4.3). */
const tinhDongTonKho = (dong, ky, stt) => {
  const ngayChotTon = dinhDangNgaySql(dong.NgayChotTon);
  const coso = {
    stt,
    maVatTu: dong.MaVatTu,
    tenVatTu: dong.TenVatTu,
    donViTinh: dong.DonViTinh,
    ngayChotTon,
    trangThaiHoatDong: Boolean(dong.TrangThaiHoatDong),
  };
  if (!ngayChotTon || dong.TonDauKy == null || ngayChotTon >= ky.denNgay) {
    return {
      ...coso,
      hasDuLieu: false,
      tonDau: null,
      nhapTrongKy: null,
      xuatTrongKy: null,
      phatSinh: null,
      tonCuoi: null,
    };
  }
  const tonDau = Number(dong.TonDauKy) + Number(dong.NhapTruocKy) - Number(dong.XuatTruocKy);
  const nhapTrongKy = Number(dong.NhapTrongKy);
  const xuatTrongKy = Number(dong.XuatTrongKy);
  const phatSinh = nhapTrongKy - xuatTrongKy;
  return {
    ...coso,
    hasDuLieu: true,
    isMocChotTrongKy: ngayChotTon > ky.tuNgay,
    tonDau,
    nhapTrongKy,
    xuatTrongKy,
    phatSinh,
    tonCuoi: tonDau + phatSinh,
  };
};

const baoCaoService = {
  xacDinhKyBaoCao,
  phanBoTyLe,
  tinhDongTonKho,

  /**
   * FN-05 · lapBaoCaoDoanhSoThang() – BM5.1.
   * Số lượt sửa = số phiếu; thành tiền = tổng TongTien của phiếu (mỗi phiếu cộng một lần);
   * nhóm theo hiệu xe ghi trên phiếu lúc sửa; KHÔNG dùng số tiền thu.
   */
  async lapBaoCaoDoanhSoThang(thang, nam) {
    const ky = xacDinhKyBaoCao(thang, nam);
    const dong = await baoCaoRepo.layDoanhSoTheoHieuXe(ky);
    const thanhTien = dong.map((d) => Number(d.ThanhTien));
    const tyLe = phanBoTyLe(thanhTien);
    const tongDoanhThu = thanhTien.reduce((acc, giaTri) => acc + giaTri, 0);

    return {
      ...ky,
      tongDoanhThu,
      tongSoLuotSua: dong.reduce((acc, d) => acc + Number(d.SoLuotSua), 0),
      tongTyLe: tongDoanhThu > 0 ? 100 : 0,
      danhSach: dong.map((d, viTri) => ({
        stt: viTri + 1,
        maHieuXe: d.MaHieuXeApDung,
        tenHieuXe: d.TenHieuXe,
        soLuotSua: Number(d.SoLuotSua),
        thanhTien: thanhTien[viTri],
        tyLe: tyLe[viTri],
      })),
    };
  },

  /**
   * FN-05 · lapBaoCaoTonKhoThang() – BM5.2.
   * Tồn đầu = Tồn mở đầu + nhập − xuất từ mốc chốt đến trước tháng; Phát sinh = nhập − xuất trong
   * tháng; Tồn cuối = Tồn đầu + Phát sinh. Không dùng SoLuongTon hiện tại.
   */
  async lapBaoCaoTonKhoThang(thang, nam) {
    const ky = xacDinhKyBaoCao(thang, nam);
    const dong = await baoCaoRepo.layBienDongTonKho(ky);
    const danhSach = dong.map((d, viTri) => tinhDongTonKho(d, ky, viTri + 1));
    return {
      ...ky,
      soVatTuThieuDuLieu: danhSach.filter((d) => !d.hasDuLieu).length,
      danhSach,
    };
  },
};

module.exports = baoCaoService;
