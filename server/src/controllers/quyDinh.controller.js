const quyDinhRepo = require("../repositories/quyDinh.repo");

const quyDinhController = {
  async getAll(req, res, next) {
    try {
      const data = await quyDinhRepo.getAllData();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async updateThamSo(req, res, next) {
    try {
      const { tenThamSo, giaTri } = req.body;
      if (giaTri < 0) {
        return res
          .status(400)
          .json({ success: false, message: "Giá trị tham số phải >= 0" });
      }
      await quyDinhRepo.updateThamSo(tenThamSo, giaTri);
      res.json({
        success: true,
        message: "Cập nhật tham số quy định thành công!",
      });
    } catch (err) {
      next(err);
    }
  },

  async addHieuXe(req, res, next) {
    try {
      const { tenHieuXe } = req.body;
      if (!tenHieuXe?.trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Tên hiệu xe không được để trống" });
      }
      await quyDinhRepo.addHieuXe(tenHieuXe.trim());
      res
        .status(201)
        .json({ success: true, message: "Thêm hiệu xe thành công!" });
    } catch (err) {
      next(err);
    }
  },

  async deleteHieuXe(req, res, next) {
    try {
      await quyDinhRepo.deleteHieuXe(req.params.id);
      res.json({ success: true, message: "Đã xóa hiệu xe!" });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể xóa hiệu xe đang có dữ liệu xe trong hệ thống!",
      });
    }
  },

  async addVatTu(req, res, next) {
    try {
      const { tenVatTu, donGiaHienTai, soLuongTon } = req.body;
      await quyDinhRepo.addVatTu(tenVatTu, donGiaHienTai || 0, soLuongTon || 0);
      res
        .status(201)
        .json({ success: true, message: "Thêm vật tư mới thành công!" });
    } catch (err) {
      next(err);
    }
  },

  async nhapKho(req, res, next) {
    try {
      const { maVatTu, soLuongNhap, donGiaMoi } = req.body;
      if (soLuongNhap <= 0) {
        return res
          .status(400)
          .json({ success: false, message: "Số lượng nhập kho phải > 0" });
      }
      await quyDinhRepo.nhapKhoVatTu(maVatTu, soLuongNhap, donGiaMoi || 0);
      res.json({ success: true, message: "Nhập kho vật tư thành công!" });
    } catch (err) {
      next(err);
    }
  },

  async addTienCong(req, res, next) {
    try {
      const { noiDungCong, mucTienCong } = req.body;
      await quyDinhRepo.addTienCong(noiDungCong, mucTienCong);
      res
        .status(201)
        .json({ success: true, message: "Thêm loại tiền công thành công!" });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = quyDinhController;
