import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';
import { dinhDangTien } from '../../utils/formatters';
import NutThaoTac from './NutThaoTac';

export default function DanhMucVatTu({ vatTu, thucHien }) {
  return (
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
        {vatTu.map((vt) => (
          <tr key={vt.MaVatTu} className={vt.TrangThaiHoatDong ? '' : 'table-light text-muted'}>
            <td>{vt.MaVatTu}</td>
            <td>{vt.TenVatTu}</td>
            <td>{vt.DonViTinh}</td>
            <td>{dinhDangTien(vt.DonGiaHienHanh)} đ</td>
            <td className="fw-bold">{vt.SoLuongTon}</td>
            <td>
              <span className={`badge ${vt.TrangThaiHoatDong ? 'bg-success' : 'bg-secondary'}`}>
                {vt.TrangThaiHoatDong ? 'Hoạt động' : 'Ngừng dùng'}
              </span>
            </td>
            <td>
              <NutThaoTac
                ten={vt.TenVatTu}
                truongTen="tenVatTu"
                gia={vt.DonGiaHienHanh}
                truongGia="donGiaHienHanh"
                isHoatDong={vt.TrangThaiHoatDong}
                capNhat={(thayDoi) =>
                  thucHien(() => quanLyDanhMucApi.capNhatVatTu(vt.MaVatTu, thayDoi))
                }
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
