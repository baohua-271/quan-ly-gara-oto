const traCuuRepo = require('../repositories/traCuu.repo');
const { layKhoaSoKhopBienSo } = require('../utils/bienSo');

const DEFAULT_PAGE_SIZE = 20;

/** Nợ hiện tại đọc thẳng từ hồ sơ xe, không cộng lại từ phiếu. */
const layCongNoHienTai = (hoSoXe) => Number(hoSoXe.TienNo);

const traCuuService = {
  DEFAULT_PAGE_SIZE,
  layCongNoHienTai,

  /** FN-03 · traCuuXe(): chỉ đọc; luôn 20 dòng/trang, client không đổi được cỡ trang. */
  async traCuuXe({ bienSo, maHieuXe, tenChuXe, conNo, trang }) {
    const { tongSo, danhSach } = await traCuuRepo.timXe({
      khoaSoKhop: bienSo ? layKhoaSoKhopBienSo(bienSo) : null,
      maHieuXe,
      tenChuXe,
      conNo,
      trang,
      soDong: DEFAULT_PAGE_SIZE,
    });
    return {
      trang,
      soDongMoiTrang: DEFAULT_PAGE_SIZE,
      tongSo,
      tongTrang: Math.ceil(tongSo / DEFAULT_PAGE_SIZE),
      danhSach: danhSach.map((dong, i) => ({
        stt: (trang - 1) * DEFAULT_PAGE_SIZE + i + 1,
        maXe: Number(dong.MaXe),
        bienSo: dong.BienSo,
        tenHieuXe: dong.TenHieuXe,
        tenChuXe: dong.TenChuXe,
        tienNo: layCongNoHienTai(dong),
      })),
    };
  },
};

module.exports = traCuuService;
