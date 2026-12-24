import { dinhDangTien } from '../../utils/formatters';

/** Ô nhập số tiền thu (chỉ nhận chữ số) kèm nút thu đủ số nợ. */
export default function OSoTienThu({ soTienThu, tienNo, isKhoa, onThayDoi }) {
  return (
    <div className="input-group">
      <input
        className="form-control text-end"
        inputMode="numeric"
        value={dinhDangTien(soTienThu)}
        onChange={(e) => onThayDoi(e.target.value.replace(/\D/g, ''))}
        disabled={isKhoa}
        placeholder="0"
      />
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={() => onThayDoi(String(tienNo))}
        disabled={isKhoa}
        title="Thu đủ toàn bộ số nợ"
      >
        Thu đủ
      </button>
    </div>
  );
}
