import { useState } from 'react';
import thuTienApi from '../../api/thuTienApi';
import { dinhDangNgay, dinhDangTien, layNgayHomNay } from '../../utils/formatters';
import BangLichSuThu from './BangLichSuThu';
import PhieuThuDaLuu from './PhieuThuDaLuu';

const DINH_DANG_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Khóa UUID cho mỗi yêu cầu ghi sổ (Spec 8.2) – giữ nguyên khi bấm lưu lại sau lỗi mạng. */
const taoKhoaYeuCau = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
      );

const taoFormTrong = (xe) => ({
  ngayThuTien: layNgayHomNay(),
  soTienThu: '',
  emailApDung: xe?.email || '',
  ghiChu: '',
});

/** Kiểm tra lớp 1 (giao diện) theo QĐ4. Backend vẫn kiểm tra lại trên số nợ mới nhất. */
const kiemTraForm = (form, xe) => {
  const soTien = Number(form.soTienThu);
  if (!form.soTienThu || soTien <= 0) return 'Số tiền thu phải lớn hơn 0.';
  if (soTien > xe.tienNo) return `Số tiền thu không được vượt số nợ ${dinhDangTien(xe.tienNo)} đ.`;
  if (!form.ngayThuTien) return 'Vui lòng chọn ngày thu tiền.';
  if (form.ngayThuTien > layNgayHomNay()) return 'Ngày thu tiền không được ở tương lai.';
  if (form.ngayThuTien < xe.ngayChotNo) {
    return `Ngày thu không được trước ngày chốt nợ ${dinhDangNgay(xe.ngayChotNo)}.`;
  }
  if (form.emailApDung.trim() && !DINH_DANG_EMAIL.test(form.emailApDung.trim())) {
    return 'Email không đúng định dạng.';
  }
  return '';
};

export default function ManHinhPhieuThuTien() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const canLapPhieu = user.vaiTro === 'ThuNgan'; // Quản lý chỉ được xem FN-04

  const [bienSoTim, setBienSoTim] = useState('');
  const [ketQuaTim, setKetQuaTim] = useState(null);
  const [thongTin, setThongTin] = useState(null);
  const [form, setForm] = useState(taoFormTrong());
  const [khoaYeuCau, setKhoaYeuCau] = useState(taoKhoaYeuCau);
  const [isDangLuu, setIsDangLuu] = useState(false);
  const [phieuHienThi, setPhieuHienThi] = useState(null);
  const [thongBao, setThongBao] = useState({ type: '', text: '' });

  const xe = thongTin?.xe;
  const hasDebt = Boolean(xe && xe.tienNo > 0);
  const soTienNhap = Number(form.soTienThu || 0);
  const noSauThuDuKien = xe ? xe.tienNo - soTienNhap : 0;

  const hienThongBao = (type, text) => setThongBao({ type, text });

  const taiThongTinXe = async (maXe, giuForm = false) => {
    const res = await thuTienApi.layThongTinXe(maXe);
    setThongTin(res.data);
    if (!giuForm) {
      setForm(taoFormTrong(res.data.xe));
      setKhoaYeuCau(taoKhoaYeuCau());
    }
  };

  const handleTimXe = async (e) => {
    e.preventDefault();
    setThongBao({ type: '', text: '' });
    setThongTin(null);
    setPhieuHienThi(null);
    try {
      const res = await thuTienApi.timXeTheoBienSo(bienSoTim);
      setKetQuaTim(res.data);
      if (res.data.length === 0) {
        hienThongBao('warning', 'Không tìm thấy xe có biển số này. Vui lòng kiểm tra lại.');
      } else if (res.data.length === 1) {
        await taiThongTinXe(res.data[0].maXe);
      }
    } catch (err) {
      hienThongBao('danger', err.message || 'Lỗi đọc dữ liệu xe!');
    }
  };

  const handleChonXe = async (maXe) => {
    setPhieuHienThi(null);
    try {
      await taiThongTinXe(maXe);
    } catch (err) {
      hienThongBao('danger', err.message || 'Lỗi đọc dữ liệu xe!');
    }
  };

  const capNhatForm = (truong, giaTri) => setForm((cu) => ({ ...cu, [truong]: giaTri }));

  const xuLyLoiLuu = async (err) => {
    if (err.success === undefined) {
      // Không nhận được phản hồi: giữ nguyên khóa để bấm lưu lại an toàn, không thu trùng.
      hienThongBao(
        'warning',
        'Không nhận được phản hồi từ máy chủ. Hãy bấm "Lưu phiếu thu" lại (giữ nguyên nội dung) để kiểm tra kết quả – hệ thống không thu trùng.'
      );
      return;
    }
    hienThongBao('danger', err.message);
    try {
      if (err.errorCode === 'KHOA_YEU_CAU_DA_DUNG') {
        // Lần gửi trước (mất phản hồi) đã ghi sổ: tải lại số nợ và làm mới form + khóa.
        await taiThongTinXe(xe.maXe);
      } else if (err.data?.tienNoHienTai !== undefined) {
        // Số nợ đã đổi do quầy khác vừa thu: cập nhật số nợ, giữ nguyên nội dung đang nhập.
        await taiThongTinXe(xe.maXe, true);
      }
    } catch {
      // Lỗi tải lại không che thông báo từ chối ở trên.
    }
  };

  const handleLuuPhieuThu = async (e) => {
    e.preventDefault();
    const loi = kiemTraForm(form, xe);
    if (loi) return hienThongBao('danger', loi);

    setIsDangLuu(true);
    try {
      const res = await thuTienApi.lapPhieuThu({
        khoaYeuCau,
        maXe: xe.maXe,
        ngayThuTien: form.ngayThuTien,
        soTienThu: soTienNhap,
        emailApDung: form.emailApDung.trim(),
        ghiChu: form.ghiChu.trim(),
      });
      hienThongBao('success', res.message);
      setPhieuHienThi(res.data);
    } catch (err) {
      await xuLyLoiLuu(err);
      setIsDangLuu(false);
      return;
    }
    try {
      await taiThongTinXe(xe.maXe);
    } catch {
      hienThongBao('warning', 'Đã lưu phiếu thu nhưng chưa tải lại được số nợ. Hãy tìm lại xe.');
    } finally {
      setIsDangLuu(false);
    }
  };

  const handleXemPhieu = async (maPhieuThu) => {
    try {
      const res = await thuTienApi.layPhieuThu(maPhieuThu);
      setPhieuHienThi(res.data);
    } catch (err) {
      hienThongBao('danger', err.message || 'Không đọc được phiếu thu!');
    }
  };

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-1">Lập phiếu thu tiền (FN-04 · BM4)</h4>
      <p className="text-muted mb-4">
        Quy định QĐ4: 0 &lt; Số tiền thu ≤ Số nợ hiện tại của xe.
        {!canLapPhieu && ' Bạn đang ở chế độ chỉ xem.'}
      </p>

      {thongBao.text && (
        <div className={`alert alert-${thongBao.type} py-2 d-print-none`}>{thongBao.text}</div>
      )}

      <form className="row g-2 mb-3 d-print-none" onSubmit={handleTimXe}>
        <div className="col-md-4">
          <input
            className="form-control"
            placeholder="Nhập biển số xe, vd 51A-123.45"
            value={bienSoTim}
            onChange={(e) => setBienSoTim(e.target.value)}
            required
          />
        </div>
        <div className="col-auto">
          <button type="submit" className="btn btn-primary">
            Tìm xe
          </button>
        </div>
      </form>

      {ketQuaTim?.length > 1 && (
        <div className="list-group mb-3 d-print-none" style={{ maxWidth: 520 }}>
          {ketQuaTim.map((x) => (
            <button
              type="button"
              key={x.maXe}
              className={`list-group-item list-group-item-action ${xe?.maXe === x.maXe ? 'active' : ''}`}
              onClick={() => handleChonXe(x.maXe)}
            >
              {x.bienSo} · {x.tenChuXe} · Nợ {dinhDangTien(x.tienNo)} đ
            </button>
          ))}
        </div>
      )}

      <PhieuThuDaLuu phieuThu={phieuHienThi} onDong={() => setPhieuHienThi(null)} />

      {xe && (
        <div className="row g-4 d-print-none">
          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div className="card-header fw-bold">Thông tin phiếu thu</div>
              <div className="card-body">
                <div
                  className={`alert ${hasDebt ? 'alert-warning' : 'alert-secondary'} d-flex justify-content-between`}
                >
                  <span>Số nợ hiện tại</span>
                  <strong>{dinhDangTien(xe.tienNo)} đ</strong>
                </div>

                <form onSubmit={handleLuuPhieuThu}>
                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Họ tên chủ xe</label>
                      <input className="form-control" value={xe.tenChuXe} readOnly />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Biển số</label>
                      <input className="form-control" value={xe.bienSo} readOnly />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Điện thoại</label>
                      <input className="form-control" value={xe.dienThoai} readOnly />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={form.emailApDung}
                        onChange={(e) => capNhatForm('emailApDung', e.target.value)}
                        disabled={!canLapPhieu || !hasDebt}
                        placeholder="Không bắt buộc"
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Ngày thu tiền</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.ngayThuTien}
                        min={xe.ngayChotNo}
                        max={layNgayHomNay()}
                        onChange={(e) => capNhatForm('ngayThuTien', e.target.value)}
                        disabled={!canLapPhieu || !hasDebt}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Số tiền thu (đ)</label>
                      <div className="input-group">
                        <input
                          className="form-control text-end"
                          inputMode="numeric"
                          value={dinhDangTien(form.soTienThu)}
                          onChange={(e) =>
                            capNhatForm('soTienThu', e.target.value.replace(/\D/g, ''))
                          }
                          disabled={!canLapPhieu || !hasDebt}
                          placeholder="0"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => capNhatForm('soTienThu', String(xe.tienNo))}
                          disabled={!canLapPhieu || !hasDebt}
                          title="Thu đủ toàn bộ số nợ"
                        >
                          Thu đủ
                        </button>
                      </div>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Ghi chú</label>
                      <input
                        className="form-control"
                        maxLength={500}
                        value={form.ghiChu}
                        onChange={(e) => capNhatForm('ghiChu', e.target.value)}
                        disabled={!canLapPhieu || !hasDebt}
                      />
                    </div>
                  </div>

                  {hasDebt && soTienNhap > 0 && (
                    <div
                      className={`small mb-2 ${noSauThuDuKien < 0 ? 'text-danger fw-bold' : 'text-muted'}`}
                    >
                      Nợ sau thu dự kiến: {dinhDangTien(noSauThuDuKien)} đ
                    </div>
                  )}
                  {!hasDebt && (
                    <div className="small text-muted mb-2">
                      Xe không còn nợ nên không thể lập phiếu thu.
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-success w-100 fw-bold"
                    disabled={!canLapPhieu || !hasDebt || isDangLuu}
                  >
                    {isDangLuu ? 'Đang ghi sổ...' : 'Lưu phiếu thu'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <BangLichSuThu danhSach={thongTin.lichSuThu} onXemPhieu={handleXemPhieu} />
          </div>
        </div>
      )}
    </div>
  );
}
