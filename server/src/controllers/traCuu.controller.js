const traCuuService = require('../services/traCuu.service');
const { docMa, docChuoi } = require('../utils/kiemTraDauVao');

const TRANG_TOI_DA = 100000;

const traCuuController = {
  // GET /api/v1/tra-cuu/xe?bienSo=&maHieuXe=&tenChuXe=&conNo=true&trang=1
  async traCuuXe(req, res, next) {
    try {
      const { bienSo, maHieuXe, tenChuXe, conNo, trang } = req.query;
      const data = await traCuuService.traCuuXe({
        bienSo: docChuoi(bienSo, 'Biển số', { toiDa: 20 }),
        maHieuXe: maHieuXe ? docMa(maHieuXe, 'Hiệu xe') : null,
        tenChuXe: docChuoi(tenChuXe, 'Tên chủ xe', { toiDa: 100 }),
        conNo: conNo === 'true',
        trang: Math.min(trang ? docMa(trang, 'Số trang') : 1, TRANG_TOI_DA),
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = traCuuController;
