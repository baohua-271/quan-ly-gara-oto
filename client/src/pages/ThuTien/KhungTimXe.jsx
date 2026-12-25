import { useState } from 'react';
import { dinhDangTien } from '../../utils/formatters';

/** Ô tìm xe theo biển số và danh sách chọn khi có nhiều xe khớp. */
export default function KhungTimXe({ ketQuaTim, maXeDangChon, onTimXe, onChonXe }) {
  const [bienSoTim, setBienSoTim] = useState('');

  const handleTimXe = (e) => {
    e.preventDefault();
    onTimXe(bienSoTim);
  };

  return (
    <>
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
              className={`list-group-item list-group-item-action ${maXeDangChon === x.maXe ? 'active' : ''}`}
              onClick={() => onChonXe(x.maXe)}
            >
              {x.bienSo} · {x.tenChuXe} · Nợ {dinhDangTien(x.tienNo)} đ
            </button>
          ))}
        </div>
      )}
    </>
  );
}
