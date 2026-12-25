const nhatKyRepo = require('../repositories/nhatKy.repo');

const DEFAULT_PAGE_SIZE = 20;

const docJson = (chuoi) => {
  try {
    return chuoi ? JSON.parse(chuoi) : null;
  } catch {
    return null;
  }
};

const nhatKyService = {
  /** Quản lý đọc nhật ký kiểm toán, mới nhất trước, 20 dòng mỗi trang (Spec 8.3). */
  async layNhatKy({ trang, ...tieuChi }) {
    const { tongSo, danhSach } = await nhatKyRepo.layDanhSach({
      ...tieuChi,
      boQua: (trang - 1) * DEFAULT_PAGE_SIZE,
      soDong: DEFAULT_PAGE_SIZE,
    });
    return {
      trang,
      tongSo,
      tongTrang: Math.ceil(tongSo / DEFAULT_PAGE_SIZE),
      danhSach: danhSach.map((dong) => ({
        maNhatKy: Number(dong.MaNhatKy),
        thoiDiem: dong.ThoiDiem,
        tenDangNhap: dong.TenDangNhap,
        thaoTac: dong.ThaoTac,
        doiTuong: dong.DoiTuong,
        maDoiTuong: dong.MaDoiTuong,
        ketQua: dong.KetQua,
        giaTriTruoc: docJson(dong.GiaTriTruoc),
        giaTriSau: docJson(dong.GiaTriSau),
      })),
    };
  },
};

module.exports = nhatKyService;
