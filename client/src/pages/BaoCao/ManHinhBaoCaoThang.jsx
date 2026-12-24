import { useState } from 'react';
import baoCaoApi from '../../api/baoCaoApi';
import BangDoanhSo from './BangDoanhSo';
import BangTonKho from './BangTonKho';

const LOAI_DOANH_SO = 'DOANH_SO';
const LOAI_TON_KHO = 'TON_KHO';
const DANH_SACH_THANG = Array.from({ length: 12 }, (_, viTri) => viTri + 1);

export default function ManHinhBaoCaoThang() {
  const homNay = new Date();
  const [thang, setThang] = useState(homNay.getMonth() + 1);
  const [nam, setNam] = useState(homNay.getFullYear());
  const [loaiBaoCao, setLoaiBaoCao] = useState(LOAI_DOANH_SO);
  const [baoCao, setBaoCao] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loi, setLoi] = useState('');

  const isKyTuongLai =
    nam > homNay.getFullYear() || (nam === homNay.getFullYear() && thang > homNay.getMonth() + 1);

  const handleLapBaoCao = async (e) => {
    e.preventDefault();
    setLoi('');
    setBaoCao(null);
    if (isKyTuongLai) {
      setLoi('Không thể lập báo cáo cho kỳ trong tương lai!');
      return;
    }
    setIsLoading(true);
    try {
      const res =
        loaiBaoCao === LOAI_DOANH_SO
          ? await baoCaoApi.layBaoCaoDoanhSo(thang, nam)
          : await baoCaoApi.layBaoCaoTonKho(thang, nam);
      setBaoCao({ loai: loaiBaoCao, ...res.data });
    } catch (err) {
      // Lỗi đọc dữ liệu: không hiển thị số 0 thay cho kết quả chưa xác định.
      setLoi(err.message || 'Lỗi đọc dữ liệu báo cáo!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-1">Báo cáo tháng (FN-05)</h4>
      <p className="text-muted mb-4">
        Tổng hợp từ dữ liệu đã ghi sổ theo ngày nghiệp vụ, từ ngày 01 đến hết ngày cuối tháng.
      </p>

      <form className="row g-2 align-items-end mb-4 d-print-none" onSubmit={handleLapBaoCao}>
        <div className="col-auto">
          <label className="form-label small fw-semibold">Tháng</label>
          <select
            className="form-select"
            value={thang}
            onChange={(e) => setThang(Number(e.target.value))}
          >
            {DANH_SACH_THANG.map((so) => (
              <option key={so} value={so}>
                Tháng {so}
              </option>
            ))}
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label small fw-semibold">Năm</label>
          <input
            type="number"
            className="form-control"
            style={{ width: 110 }}
            min={2000}
            max={homNay.getFullYear()}
            value={nam}
            onChange={(e) => setNam(Number(e.target.value))}
            required
          />
        </div>
        <div className="col-auto">
          <label className="form-label small fw-semibold">Loại báo cáo</label>
          <select
            className="form-select"
            value={loaiBaoCao}
            onChange={(e) => setLoaiBaoCao(e.target.value)}
          >
            <option value={LOAI_DOANH_SO}>BM5.1 · Doanh số theo hiệu xe</option>
            <option value={LOAI_TON_KHO}>BM5.2 · Tồn vật tư phụ tùng</option>
          </select>
        </div>
        <div className="col-auto">
          <button type="submit" className="btn btn-primary fw-bold" disabled={isLoading}>
            {isLoading ? 'Đang lập...' : 'Lập báo cáo'}
          </button>
        </div>
        {baoCao && (
          <div className="col-auto">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => window.print()}
            >
              In báo cáo
            </button>
          </div>
        )}
      </form>

      {loi && <div className="alert alert-danger py-2">{loi}</div>}
      {baoCao?.loai === LOAI_DOANH_SO && <BangDoanhSo baoCao={baoCao} />}
      {baoCao?.loai === LOAI_TON_KHO && <BangTonKho baoCao={baoCao} />}
    </div>
  );
}
