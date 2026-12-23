import { useEffect, useState } from "react";
import quyDinhApi from "../../api/quyDinhApi";

export default function ManHinhDanhMuc() {
  const [data, setData] = useState({
    thamSo: [],
    hieuXe: [],
    vatTu: [],
    tienCong: [],
  });
  const [soXeToiDa, setSoXeToiDa] = useState(30);
  const [kiemTraVuotNo, setKiemTraVuotNo] = useState(1);
  const [tenHieuXeMoi, setTenHieuXeMoi] = useState("");
  const [vatTuMoi, setVatTuMoi] = useState({
    tenVatTu: "",
    donGiaHienTai: "",
    soLuongTon: "",
  });
  const [nhapKho, setNhapKho] = useState({
    maVatTu: "",
    soLuongNhap: "",
    donGiaMoi: "",
  });
  const [tienCongMoi, setTienCongMoi] = useState({
    noiDungCong: "",
    mucTienCong: "",
  });
  const [thongBao, setThongBao] = useState({ type: "", text: "" });

  const loadData = async () => {
    try {
      const res = await quyDinhApi.getAll();
      setData(res.data);
      const ts1 = res.data.thamSo.find(
        (item) => item.TenThamSo === "SoXeTiepNhanToiDa",
      );
      if (ts1) setSoXeToiDa(ts1.GiaTri);
      const ts2 = res.data.thamSo.find(
        (item) => item.TenThamSo === "KiemTraTienThuVuotNo",
      );
      if (ts2) setKiemTraVuotNo(ts2.GiaTri);
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const hienThongBao = (type, text) => {
    setThongBao({ type, text });
    setTimeout(() => setThongBao({ type: "", text: "" }), 3500);
  };

  // Cập nhật QĐ1: Số xe tiếp nhận tối đa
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

  // Cập nhật QĐ2: Kiểm tra số tiền thu không vượt quá số tiền nợ
  const handleCapNhatQD2 = async (giaTriMoi) => {
    try {
      const res = await quyDinhApi.updateThamSo({
        tenThamSo: "KiemTraTienThuVuotNo",
        giaTri: giaTriMoi,
      });
      setKiemTraVuotNo(giaTriMoi);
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
      const res = await quyDinhApi.addVatTu({
        tenVatTu: vatTuMoi.tenVatTu,
        donGiaHienTai: Number(vatTuMoi.donGiaHienTai),
        soLuongTon: Number(vatTuMoi.soLuongTon),
      });
      setVatTuMoi({ tenVatTu: "", donGiaHienTai: "", soLuongTon: "" });
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleNhapKho = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.nhapKho({
        maVatTu: Number(nhapKho.maVatTu),
        soLuongNhap: Number(nhapKho.soLuongNhap),
        donGiaMoi: Number(nhapKho.donGiaMoi || 0),
      });
      setNhapKho({ maVatTu: "", soLuongNhap: "", donGiaMoi: "" });
      hienThongBao("success", res.message);
      loadData();
    } catch (err) {
      hienThongBao("danger", err.message);
    }
  };

  const handleThemTienCong = async (e) => {
    e.preventDefault();
    try {
      const res = await quyDinhApi.addTienCong({
        noiDungCong: tienCongMoi.noiDungCong,
        mucTienCong: Number(tienCongMoi.mucTienCong),
      });
      setTienCongMoi({ noiDungCong: "", mucTienCong: "" });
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

      {/* Khối 1: Tham số quy định QĐ1 & QĐ2 */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-dark text-white fw-bold">
          1. Thay đổi tham số quy định (QĐ1 & QĐ2)
        </div>
        <div className="card-body">
          {/* QĐ1 */}
          <form
            onSubmit={handleCapNhatQD1}
            className="row g-3 align-items-center mb-3 pb-3 border-bottom"
          >
            <div className="col-md-5">
              <label className="col-form-label fw-semibold">
                QĐ1 – Số xe tiếp nhận tối đa / ngày:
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
                Lưu QĐ1
              </button>
            </div>
          </form>

          {/* QĐ2 */}
          <div className="row g-3 align-items-center">
            <div className="col-md-5">
              <span className="fw-semibold">
                QĐ2 – Áp dụng quy định số tiền thu không vượt quá tiền nợ:
              </span>
            </div>
            <div className="col-auto">
              <div className="form-check form-switch fs-5">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="switchQD2"
                  checked={kiemTraVuotNo === 1}
                  onChange={(e) => handleCapNhatQD2(e.target.checked ? 1 : 0)}
                />
                <label
                  className="form-check-label fs-6 fw-semibold"
                  htmlFor="switchQD2"
                >
                  {kiemTraVuotNo === 1
                    ? "Đang bật (Có kiểm tra)"
                    : "Đang tắt (Cho phép thu vượt)"}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Khối 2: Nhập kho vật tư & Danh mục vật tư */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-dark text-white fw-bold">
          2. Quản lý Vật tư & Nhập kho
        </div>
        <div className="card-body">
          <form
            onSubmit={handleNhapKho}
            className="row g-2 mb-3 p-3 bg-light rounded border"
          >
            <div className="col-12 fw-bold text-success">
              Nhập thêm số lượng vào kho:
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={nhapKho.maVatTu}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, maVatTu: e.target.value })
                }
                required
              >
                <option value="">-- Chọn vật tư cần nhập kho --</option>
                {data.vatTu.map((vt) => (
                  <option key={vt.MaVatTu} value={vt.MaVatTu}>
                    {vt.TenVatTu} (Tồn: {vt.SoLuongTon})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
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
            <div className="col-md-3">
              <input
                type="number"
                className="form-control"
                placeholder="Đơn giá mới (bỏ trống nếu giữ cũ)"
                value={nhapKho.donGiaMoi}
                onChange={(e) =>
                  setNhapKho({ ...nhapKho, donGiaMoi: e.target.value })
                }
                min="0"
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-success w-100">
                Nhập kho
              </button>
            </div>
          </form>

          <form onSubmit={handleThemVatTu} className="row g-2 mb-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Tên vật tư mới..."
                value={vatTuMoi.tenVatTu}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, tenVatTu: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-3">
              <input
                type="number"
                className="form-control"
                placeholder="Đơn giá (VND)"
                value={vatTuMoi.donGiaHienTai}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, donGiaHienTai: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-3">
              <input
                type="number"
                className="form-control"
                placeholder="Số lượng tồn ban đầu"
                value={vatTuMoi.soLuongTon}
                onChange={(e) =>
                  setVatTuMoi({ ...vatTuMoi, soLuongTon: e.target.value })
                }
                required
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-outline-primary w-100">
                + Thêm mới
              </button>
            </div>
          </form>

          <table className="table table-bordered table-hover">
            <thead className="table-secondary">
              <tr>
                <th>Mã VT</th>
                <th>Tên vật tư / phụ tùng</th>
                <th>Đơn giá hiện tại</th>
                <th>Số lượng tồn</th>
              </tr>
            </thead>
            <tbody>
              {data.vatTu.map((vt) => (
                <tr key={vt.MaVatTu}>
                  <td>{vt.MaVatTu}</td>
                  <td>{vt.TenVatTu}</td>
                  <td>{Number(vt.DonGiaHienTai).toLocaleString("vi-VN")} đ</td>
                  <td className="fw-bold">{vt.SoLuongTon}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Khối 3: Danh mục Hiệu xe & Tiền công */}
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
                    className="list-group-item d-flex justify-content-between"
                  >
                    <span>{hx.TenHieuXe}</span>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={async () => {
                        try {
                          await quyDinhApi.deleteHieuXe(hx.MaHieuXe);
                          loadData();
                        } catch (err) {
                          hienThongBao("danger", err.message);
                        }
                      }}
                    >
                      Xóa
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
              4. Danh mục Tiền công
            </div>
            <div className="card-body">
              <form onSubmit={handleThemTienCong} className="row g-2 mb-3">
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nội dung công việc..."
                    value={tienCongMoi.noiDungCong}
                    onChange={(e) =>
                      setTienCongMoi({
                        ...tienCongMoi,
                        noiDungCong: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Mức tiền công (VND)"
                    value={tienCongMoi.mucTienCong}
                    onChange={(e) =>
                      setTienCongMoi({
                        ...tienCongMoi,
                        mucTienCong: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="col-md-2">
                  <button type="submit" className="btn btn-primary w-100">
                    Thêm
                  </button>
                </div>
              </form>
              <table className="table table-bordered">
                <thead className="table-secondary">
                  <tr>
                    <th>Nội dung công</th>
                    <th>Mức tiền công</th>
                  </tr>
                </thead>
                <tbody>
                  {data.tienCong.map((tc) => (
                    <tr key={tc.MaTienCong}>
                      <td>{tc.NoiDungCong}</td>
                      <td>
                        {Number(tc.MucTienCong).toLocaleString("vi-VN")} đ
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
