import { useEffect, useState } from "react";
import quyDinhApi from "../../api/quyDinhApi";

export default function ManHinhDanhMuc() {
  const today = new Date().toISOString().split("T")[0];

  const [data, setData] = useState({
    thamSo: [],
    hieuXe: [],
    vatTu: [],
    tienCong: [],
    phieuNhap: [],
  });
  const [soXeToiDa, setSoXeToiDa] = useState(30);
  const [tenHieuXeMoi, setTenHieuXeMoi] = useState("");

  const [vatTuMoi, setVatTuMoi] = useState({
    tenVatTu: "",
    donViTinh: "",
    donGiaHienHanh: "",
    ngayChotTon: today,
    tonDauKy: 0,
  });

  const [nhapKho, setNhapKho] = useState({
    maVatTu: "",
    ngayNhap: today,
    soLuongNhap: "",
    donGiaNhap: "",
    ghiChu: "",
  });

  const [tienCongMoi, setTienCongMoi] = useState({
    tenLoaiTienCong: "",
    donGiaTienCong: "",
  });
  const [thongBao, setThongBao] = useState({ type: "", text: "" });

  const hienThongBao = (type, text) => {
    setThongBao({ type, text });
    setTimeout(() => setThongBao({ type: "", text: "" }), 4000);
  };

  const loadData = async () => {
    try {
      const res = await quyDinhApi.getAll();
      setData(res.data);
      const ts1 = res.data.thamSo.find(
        (item) => item.TenThamSo === "SoXeTiepNhanToiDa",
      );
      if (ts1) setSoXeToiDa(ts1.GiaTri);
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  // Chỉ tải một lần khi mở màn hình; các thao tác lưu tự gọi lại loadData.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapNhatQD1 = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.updateThamSo({
        tenThamSo: "SoXeTiepNhanToiDa",
        giaTri: Number(soXeToiDa),
      });
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleThemHieuXe = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.addHieuXe({ tenHieuXe: tenHieuXeMoi });
      setTenHieuXeMoi("");
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleThemVatTu = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.addVatTu(vatTuMoi);
      setVatTuMoi({
        tenVatTu: "",
        donViTinh: "",
        donGiaHienHanh: "",
        ngayChotTon: today,
        tonDauKy: 0,
      });
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleNhapKho = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.nhapKho(nhapKho);
      setNhapKho({
        maVatTu: "",
        ngayNhap: today,
        soLuongNhap: "",
        donGiaNhap: "",
        ghiChu: "",
      });
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleThemTienCong = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.addTienCong(tienCongMoi);
      setTienCongMoi({ tenLoaiTienCong: "", donGiaTienCong: "" });
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleSuaGiaVatTu = async (vt) => {
    const giaMoi = window.prompt(
      `Nhập đơn giá bán mới cho "${vt.TenVatTu}" (VND):`,
      vt.DonGiaHienHanh,
    );
    if (giaMoi === null) return;
    try {
      const res = await quyDinhApi.updateGiaVatTu(vt.MaVatTu, Number(giaMoi));
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleSuaGiaTienCong = async (tc) => {
    const giaMoi = window.prompt(
      `Nhập đơn giá mới cho "${tc.TenLoaiTienCong}" (VND):`,
      tc.DonGiaTienCong,
    );
    if (giaMoi === null) return;
    try {
      const res = await quyDinhApi.updateGiaTienCong(
        tc.MaTienCong,
        Number(giaMoi),
      );
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4 text-primary fw-bold">
        Quản Lý Danh Mục, Tham Số & Nhập Kho (FN-06)
      </h3>

      {thongBao.text && (
        <div className={`alert alert-${thongBao.type} fw-semibold`}>
          {thongBao.text}
        </div>
      )}

      {/* Khối 1: Tham số quy định QĐ1 */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-dark text-white fw-bold">
          1. Thay đổi tham số quy định (QĐ1)
        </div>
        <div className="card-body">
          <form
            onSubmit={handleCapNhatQD1}
            className="row g-3 align-items-center"
          >
            <div className="col-auto">
              <label className="col-form-label fw-semibold">
                Trần số lượng xe tiếp nhận tối đa / ngày:
              </label>
            </div>
            <div className="col-auto">
              <input
                type="number"
                className="form-control"
                value={soXeToiDa}
                onChange={(e) => setSoXeToiDa(e.target.value)}
                min="1"
                required
              />
            </div>
            <div className="col-auto">
              <button type="submit" className="btn btn-primary">
                Lưu tham số
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Khối 2: Nhập kho vật tư & Quản lý danh mục vật tư */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-dark text-white fw-bold">
          2. Nhập kho & Danh mục Vật tư phụ tùng
        </div>
        <div className="card-body">
          {/* Form lập phiếu nhập kho (PHIEU_NHAP_VAT_TU) */}
          <form
            onSubmit={handleNhapKho}
            className="row g-2 mb-4 p-3 bg-light rounded border"
          >
            <div className="col-12 fw-bold text-success">
              Lập phiếu nhập kho vật tư:
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={nhapKho.maVatTu}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, maVatTu: e.target.value })
                }
                required
              >
                <option value="">-- Chọn vật tư nhập --</option>
                {data.vatTu
                  .filter((vt) => vt.TrangThaiHoatDong)
                  .map((vt) => (
                    <option key={vt.MaVatTu} value={vt.MaVatTu}>
                      {vt.TenVatTu} ({vt.DonViTinh} - Tồn: {vt.SoLuongTon})
                    </option>
                  ))}
              </select>
            </div>
            <div className="col-md-2">
              <input
                type="date"
                className="form-control"
                value={nhapKho.ngayNhap}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, ngayNhap: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Số lượng nhập"
                value={nhapKho.soLuongNhap}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, soLuongNhap: e.target.value })
                }
                min="1"
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Đơn giá mua (đ)"
                value={nhapKho.donGiaNhap}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, donGiaNhap: e.target.value })
                }
                min="0"
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                placeholder="Ghi chú..."
                value={nhapKho.ghiChu}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, ghiChu: e.target.value })
                }
              />
            </div>
            <div className="col-md-1">
              <button type="submit" className="btn btn-success w-100">
                Nhập
              </button>
            </div>
          </form>

          {/* Form thêm loại vật tư mới */}
          <form onSubmit={handleThemVatTu} className="row g-2 mb-3">
            <div className="col-12 fw-bold text-primary">
              Thêm loại vật tư mới vào danh mục:
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Tên vật tư..."
                value={vatTuMoi.tenVatTu}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, tenVatTu: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                placeholder="Đơn vị (Chiếc, Bộ...)"
                value={vatTuMoi.donViTinh}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, donViTinh: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Đơn giá bán (đ)"
                value={vatTuMoi.donGiaHienHanh}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, donGiaHienHanh: e.target.value })
                }
                min="0"
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="date"
                className="form-control"
                title="Ngày chốt tồn ban đầu"
                value={vatTuMoi.ngayChotTon}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, ngayChotTon: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Tồn đầu kỳ"
                value={vatTuMoi.tonDauKy}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, tonDauKy: e.target.value })
                }
                min="0"
                required
              />
            </div>
            <div className="col-md-1">
              <button type="submit" className="btn btn-outline-primary w-100">
                + Thêm
              </button>
            </div>
          </form>

          {/* Bảng danh mục vật tư */}
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-secondary">
              <tr>
                <th>Mã</th>
                <th>Tên vật tư</th>
                <th>ĐVT</th>
                <th>Đơn giá bán hiện hành</th>
                <th>Tồn hiện tại</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {data.vatTu.map((vt) => (
                <tr
                  key={vt.MaVatTu}
                  className={
                    !vt.TrangThaiHoatDong ? "table-light text-muted" : ""
                  }
                >
                  <td>{vt.MaVatTu}</td>
                  <td>{vt.TenVatTu}</td>
                  <td>{vt.DonViTinh}</td>
                  <td>{Number(vt.DonGiaHienHanh).toLocaleString("vi-VN")} đ</td>
                  <td className="fw-bold">{vt.SoLuongTon}</td>
                  <td>
                    <span
                      className={`badge ${vt.TrangThaiHoatDong ? "bg-success" : "bg-secondary"}`}
                    >
                      {vt.TrangThaiHoatDong ? "Hoạt động" : "Ngừng dùng"}
                    </span>
                  </td>
                  <td className="d-flex gap-1">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleSuaGiaVatTu(vt)}
                    >
                      Sửa giá
                    </button>
                    <button
                      className={`btn btn-sm ${vt.TrangThaiHoatDong ? "btn-outline-danger" : "btn-outline-success"}`}
                      onClick={async () => {
                        await quyDinhApi.toggleVatTu(
                          vt.MaVatTu,
                          !vt.TrangThaiHoatDong,
                        );
                        loadData();
                      }}
                    >
                      {vt.TrangThaiHoatDong ? "Ngừng dùng" : "Kích hoạt"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Khối 3: Danh mục Hiệu xe & Loại tiền công */}
      <div className="row">
        <div className="col-md-5">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-dark text-white fw-bold">
              3. Danh mục Hiệu xe
            </div>
            <div className="card-body">
              <form onSubmit={handleThemHieuXe} className="input-group mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nhập tên hiệu xe..."
                  value={tenHieuXeMoi}
                  onChange={(e) => setTenHieuXeMoi(e.target.value)}
                  required
                />
                <button className="btn btn-primary" type="submit">
                  Thêm
                </button>
              </form>
              <ul className="list-group">
                {data.hieuXe.map((hx) => (
                  <li
                    key={hx.MaHieuXe}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <span
                      className={
                        !hx.TrangThaiHoatDong
                          ? "text-decoration-line-through text-muted"
                          : ""
                      }
                    >
                      {hx.TenHieuXe}
                    </span>
                    <button
                      className={`btn btn-sm ${hx.TrangThaiHoatDong ? "btn-outline-danger" : "btn-outline-success"}`}
                      onClick={async () => {
                        await quyDinhApi.toggleHieuXe(
                          hx.MaHieuXe,
                          !hx.TrangThaiHoatDong,
                        );
                        loadData();
                      }}
                    >
                      {hx.TrangThaiHoatDong ? "Ngừng dùng" : "Kích hoạt"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-dark text-white fw-bold">
              4. Danh mục Loại tiền công
            </div>
            <div className="card-body">
              <form onSubmit={handleThemTienCong} className="row g-2 mb-3">
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Tên loại công việc..."
                    value={tienCongMoi.tenLoaiTienCong}
                    onChange={(e) =>
                      setTienCongMoi({
                        ...tienCongMoi,
                        tenLoaiTienCong: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Đơn giá công (đ)"
                    value={tienCongMoi.donGiaTienCong}
                    onChange={(e) =>
                      setTienCongMoi({
                        ...tienCongMoi,
                        donGiaTienCong: e.target.value,
                      })
                    }
                    min="0"
                    required
                  />
                </div>
                <div className="col-md-2">
                  <button type="submit" className="btn btn-primary w-100">
                    Thêm
                  </button>
                </div>
              </form>
              <table className="table table-bordered align-middle">
                <thead className="table-secondary">
                  <tr>
                    <th>Tên loại tiền công</th>
                    <th>Đơn giá</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.tienCong.map((tc) => (
                    <tr
                      key={tc.MaTienCong}
                      className={
                        !tc.TrangThaiHoatDong ? "table-light text-muted" : ""
                      }
                    >
                      <td>{tc.TenLoaiTienCong}</td>
                      <td>
                        {Number(tc.DonGiaTienCong).toLocaleString("vi-VN")} đ
                      </td>
                      <td className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleSuaGiaTienCong(tc)}
                        >
                          Sửa giá
                        </button>
                        <button
                          className={`btn btn-sm ${tc.TrangThaiHoatDong ? "btn-outline-danger" : "btn-outline-success"}`}
                          onClick={async () => {
                            await quyDinhApi.toggleTienCong(
                              tc.MaTienCong,
                              !tc.TrangThaiHoatDong,
                            );
                            loadData();
                          }}
                        >
                          {tc.TrangThaiHoatDong ? "Ngừng" : "Bật"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
