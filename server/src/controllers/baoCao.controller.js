const baoCaoService = require('../services/baoCao.service');
const { docSoNguyen } = require('../utils/docDuLieu');

const docKyBaoCao = (query) => ({
  thang: docSoNguyen(query.thang),
  nam: docSoNguyen(query.nam),
});

const baoCaoController = {
  // GET /api/v1/bao-cao/doanh-so?thang=11&nam=2026  (BM5.1)
  async layBaoCaoDoanhSo(req, res, next) {
    try {
      const { thang, nam } = docKyBaoCao(req.query);
      const data = await baoCaoService.lapBaoCaoDoanhSoThang(thang, nam);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/v1/bao-cao/ton-kho?thang=11&nam=2026  (BM5.2)
  async layBaoCaoTonKho(req, res, next) {
    try {
      const { thang, nam } = docKyBaoCao(req.query);
      const data = await baoCaoService.lapBaoCaoTonKhoThang(thang, nam);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = baoCaoController;
