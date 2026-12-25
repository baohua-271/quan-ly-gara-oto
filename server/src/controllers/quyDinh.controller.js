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
      if (!Number.isInteger(Number(giaTri)) || Number(giaTri) <= 0) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Giá trị tham số phải là số nguyên dương (> 0)!",
          });
      }
      const daCapNhat = await quyDinhRepo.updateThamSo(
        tenThamSo,
        Number(giaTri),
        req.user.maTK,
      );
      if (!daCapNhat) {
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tham số!" });
      }
      res.json({
        success: true,
        message: "Cập nhật tham số quy định thành công!",
      });
    } catch (err) {
      next(err);
    }
  },

  // Hiệu xe
  async addHieuXe(req, res, next) {
    try {
      const { tenHieuXe } = req.body;
      if (!tenHieuXe?.trim()) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Tên hiệu xe không được để trống!",
          });
      }
      await quyDinhRepo.addHieuXe(tenHieuXe.trim());
      res
        .status(201)
        .json({ success: true, message: "Thêm hiệu xe thành công!" });
    } catch (err) {
      if (err.number === 2627) {
        return res
          .status(400)
          .json({ success: false, message: "Tên hiệu xe đã tồn tại!" });
      }
      next(err);
    }
  },

  async toggleHieuXe(req, res, next) {
    try {
      await quyDinhRepo.toggleHieuXe(req.params.id, req.body.trangThai);
      res.json({ success: true, message: "Đã cập nhật trạng thái hiệu xe!" });
    } catch (err) {
      next(err);
    }
  },

  // Vật tư & Nhập kho
  async addVatTu(req, res, next) {
    try {
      const { tenVatTu, donViTinh, donGiaHienHanh, ngayChotTon, tonDauKy } =
        req.body;
      if (!tenVatTu?.trim() || !donViTinh?.trim()) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Tên vật tư và đơn vị tính không được để trống!",
          });
      }
      await quyDinhRepo.addVatTu({
        tenVatTu: tenVatTu.trim(),
        donViTinh: donViTinh.trim(),
        donGiaHienHanh: Number(donGiaHienHanh || 0),
        ngayChotTon: ngayChotTon || new Date().toISOString().split("T")[0],
        tonDauKy: Number(tonDauKy || 0),
      });
      res
        .status(201)
        .json({ success: true, message: "Thêm vật tư mới thành công!" });
    } catch (err) {
      if (err.number === 2627) {
        return res
          .status(400)
          .json({ success: false, message: "Tên vật tư đã tồn tại!" });
      }
      next(err);
    }
  },

  async updateGiaVatTu(req, res, next) {
    try {
      const { donGiaHienHanh } = req.body;
      if (Number(donGiaHienHanh) < 0) {
        return res
          .status(400)
          .json({ success: false, message: "Đơn giá vật tư không được âm!" });
      }
      await quyDinhRepo.updateGiaVatTu(req.params.id, Number(donGiaHienHanh));
      res.json({ success: true, message: "Đã cập nhật đơn giá bán vật tư!" });
    } catch (err) {
      next(err);
    }
  },

  async toggleVatTu(req, res, next) {
    try {
      await quyDinhRepo.toggleVatTu(req.params.id, req.body.trangThai);
      res.json({
        success: true,
        message: "Đã cập nhật trạng thái sử dụng vật tư!",
      });
    } catch (err) {
      next(err);
    }
  },

  async nhapKho(req, res, next) {
    try {
      const { maVatTu, ngayNhap, soLuongNhap, donGiaNhap, ghiChu } = req.body;
      if (!maVatTu || Number(soLuongNhap) <= 0 || Number(donGiaNhap) < 0) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Vui lòng nhập đầy đủ vật tư, số lượng > 0 và đơn giá nhập >= 0!",
          });
      }
      await quyDinhRepo.nhapKhoVatTu({
        maVatTu: Number(maVatTu),
        ngayNhap: ngayNhap || new Date().toISOString().split("T")[0],
        soLuongNhap: Number(soLuongNhap),
        donGiaNhap: Number(donGiaNhap),
        ghiChu,
      });
      res
        .status(201)
        .json({
          success: true,
          message: "Ghi phiếu nhập kho và cộng tồn thành công!",
        });
    } catch (err) {
      next(err);
    }
  },

  // Tiền công
  async addTienCong(req, res, next) {
    try {
      const { tenLoaiTienCong, donGiaTienCong } = req.body;
      if (!tenLoaiTienCong?.trim() || Number(donGiaTienCong) < 0) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Tên loại công không được trống và đơn giá >= 0!",
          });
      }
      await quyDinhRepo.addTienCong(
        tenLoaiTienCong.trim(),
        Number(donGiaTienCong),
      );
      res
        .status(201)
        .json({ success: true, message: "Thêm loại tiền công thành công!" });
    } catch (err) {
      if (err.number === 2627) {
        return res
          .status(400)
          .json({ success: false, message: "Tên loại tiền công đã tồn tại!" });
      }
      next(err);
    }
  },

  async updateGiaTienCong(req, res, next) {
    try {
      const { donGiaTienCong } = req.body;
      if (Number(donGiaTienCong) < 0) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Đơn giá tiền công không được âm!",
          });
      }
      await quyDinhRepo.updateGiaTienCong(
        req.params.id,
        Number(donGiaTienCong),
      );
      res.json({ success: true, message: "Đã cập nhật đơn giá tiền công!" });
    } catch (err) {
      next(err);
    }
  },

  async toggleTienCong(req, res, next) {
    try {
      await quyDinhRepo.toggleTienCong(req.params.id, req.body.trangThai);
      res.json({
        success: true,
        message: "Đã cập nhật trạng thái loại tiền công!",
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = quyDinhController;
