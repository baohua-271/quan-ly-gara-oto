import { useId } from 'react';

/** Ô nhập có nhãn; truyền `luaChon` để hiển thị danh sách chọn. */
export default function TruongNhap({ nhan, cot = 'col-md-6', luaChon, ...thuocTinh }) {
  const id = useId();
  return (
    <div className={cot}>
      <label className="form-label small fw-semibold" htmlFor={id}>
        {nhan}
        {thuocTinh.required && <span className="text-danger"> *</span>}
      </label>
      {luaChon ? (
        <select id={id} className="form-select" {...thuocTinh}>
          <option value="">-- Chọn --</option>
          {luaChon.map(({ ma, ten }) => (
            <option key={ma} value={ma}>
              {ten}
            </option>
          ))}
        </select>
      ) : (
        <input id={id} className="form-control" {...thuocTinh} />
      )}
    </div>
  );
}
