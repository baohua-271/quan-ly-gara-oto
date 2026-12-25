import { useEffect, useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';
import ThongBao from '../../components/common/ThongBao';
import BangKetQua from './BangKetQua';
import FormTraCuu from './FormTraCuu';
import useTraCuu from './useTraCuu';

/** FN-03 · BM3. Cả bốn vai trò được xem; màn hình chỉ đọc dữ liệu. */
export default function ManHinhTraCuuXe() {
  const [hieuXe, setHieuXe] = useState([]);
  const { ketQua, loi, isDangTai, timXe, chuyenTrang } = useTraCuu();

  useEffect(() => {
    quanLyDanhMucApi
      .layTatCa()
      .then((res) => setHieuXe(res.data.hieuXe.map((h) => ({ ma: h.MaHieuXe, ten: h.TenHieuXe }))))
      .catch(() => setHieuXe([]));
  }, []);

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-1">Tra cứu xe và công nợ (FN-03 · BM3)</h4>
      <p className="text-muted">
        Nhập nhiều tiêu chí thì xe phải thỏa tất cả. Bỏ trống để xem mọi xe.
      </p>
      <FormTraCuu hieuXe={hieuXe} isDangTai={isDangTai} onTim={timXe} />
      <ThongBao thongBao={{ type: 'danger', text: loi }} />
      {ketQua && <BangKetQua ketQua={ketQua} isDangTai={isDangTai} onChuyenTrang={chuyenTrang} />}
    </div>
  );
}
