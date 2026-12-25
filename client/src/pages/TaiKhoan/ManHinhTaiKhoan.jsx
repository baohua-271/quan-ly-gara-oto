import taiKhoanApi from '../../api/taiKhoanApi';
import ThongBao from '../../components/common/ThongBao';
import { layNguoiDung } from '../../utils/phien';
import DongTaiKhoan from './DongTaiKhoan';
import FormTaiKhoan from './FormTaiKhoan';
import useTaiKhoan from './useTaiKhoan';

/** Quản trị tài khoản của bốn vai trò. Chỉ Quản lý được mở. */
export default function ManHinhTaiKhoan() {
  const { danhSach, thongBao, thucHien } = useTaiKhoan();
  const { maTK } = layNguoiDung();

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-3">Quản lý tài khoản</h4>
      <ThongBao thongBao={thongBao} />
      <FormTaiKhoan thucHien={thucHien} />
      <table className="table table-bordered align-middle">
        <thead className="table-light">
          <tr>
            <th>Tên đăng nhập</th>
            <th>Họ tên</th>
            <th>Vai trò</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {danhSach.map((tk) => (
            <DongTaiKhoan
              key={tk.maTK}
              taiKhoan={tk}
              isDangDung={tk.maTK === maTK}
              onCapNhat={(thayDoi) => thucHien(() => taiKhoanApi.capNhatTaiKhoan(tk.maTK, thayDoi))}
              onDatLaiMatKhau={(matKhau) =>
                thucHien(() => taiKhoanApi.datLaiMatKhau(tk.maTK, matKhau))
              }
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
