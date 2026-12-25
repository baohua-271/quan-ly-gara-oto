import { dinhDangTien } from '../../utils/formatters';
import { timTienCong, timVatTu, tinhThanhTienDong } from './phieuSuaForm';

/** Một dòng BM2. Bỏ trống vật tư khi dòng chỉ tính công. */
export default function DongChiTiet({ stt, dong, danhMuc, isDongDuyNhat, onCapNhat, onXoa }) {
  const vatTu = timVatTu(danhMuc, dong.maVatTu);
  const taoThuocTinh = (truong, ten) => ({
    value: dong[truong],
    onChange: (e) => onCapNhat({ ...dong, [truong]: e.target.value }),
    'aria-label': `${ten} dòng ${stt}`,
  });
  return (
    <tr>
      <td>{stt}</td>
      <td>
        <input
          className="form-control form-control-sm"
          maxLength={255}
          {...taoThuocTinh('noiDung', 'Nội dung')}
        />
      </td>
      <td>
        <select className="form-select form-select-sm" {...taoThuocTinh('maVatTu', 'Vật tư')}>
          <option value="">Không dùng vật tư</option>
          {danhMuc.vatTu.map((v) => (
            <option key={v.maVatTu} value={v.maVatTu} disabled={v.soLuongTon === 0}>
              {v.tenVatTu} (còn {v.soLuongTon})
            </option>
          ))}
        </select>
      </td>
      <td style={{ width: 80 }}>
        {vatTu && (
          <input
            type="number"
            min="1"
            className="form-control form-control-sm text-end"
            {...taoThuocTinh('soLuong', 'Số lượng')}
          />
        )}
      </td>
      <td className="text-end">{vatTu ? dinhDangTien(vatTu.donGia) : '—'}</td>
      <td>
        <select
          className="form-select form-select-sm"
          {...taoThuocTinh('maTienCong', 'Tiền công')}
        >
          <option value="">-- Chọn loại công --</option>
          {danhMuc.tienCong.map((t) => (
            <option key={t.maTienCong} value={t.maTienCong}>
              {t.tenTienCong}
            </option>
          ))}
        </select>
      </td>
      <td className="text-end">
        {dinhDangTien(timTienCong(danhMuc, dong.maTienCong)?.donGia) || '—'}
      </td>
      <td className="text-end fw-semibold">{dinhDangTien(tinhThanhTienDong(dong, danhMuc))}</td>
      <td>
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          aria-label={`Xóa dòng ${stt}`}
          disabled={isDongDuyNhat}
          onClick={onXoa}
        >
          ×
        </button>
      </td>
    </tr>
  );
}
