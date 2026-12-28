import BangDoanhSo from './BangDoanhSo';
import BangTonKho from './BangTonKho';
import FormKyBaoCao from './FormKyBaoCao';
import { LOAI_DOANH_SO, LOAI_TON_KHO } from './loaiBaoCao';
import useBaoCaoThang from './useBaoCaoThang';

export default function ManHinhBaoCaoThang() {
  const { baoCao, isLoading, loi, lapBaoCao } = useBaoCaoThang();

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-1">Báo cáo tháng (FN-05)</h4>
      <p className="text-muted mb-4">
        Tổng hợp từ dữ liệu đã ghi sổ theo ngày nghiệp vụ, từ ngày 01 đến hết ngày cuối tháng.
      </p>

      <FormKyBaoCao isLoading={isLoading} canIn={Boolean(baoCao)} onLapBaoCao={lapBaoCao} />

      {loi && (
        <div className="alert alert-danger py-2" role="alert">
          {loi}
        </div>
      )}
      {baoCao?.loai === LOAI_DOANH_SO && <BangDoanhSo baoCao={baoCao} />}
      {baoCao?.loai === LOAI_TON_KHO && <BangTonKho baoCao={baoCao} />}
    </div>
  );
}
