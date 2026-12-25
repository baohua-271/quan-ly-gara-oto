import { useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';

/** Gửi kèm phiên bản đang xem; máy chủ từ chối nếu người khác vừa đổi tham số (Spec 4.4). */
export default function FormThamSo({ thamSo, thucHien }) {
  const [giaTri, setGiaTri] = useState(thamSo.GiaTri);

  const handleLuu = (e) => {
    e.preventDefault();
    thucHien(() =>
      quanLyDanhMucApi.capNhatThamSo({
        tenThamSo: thamSo.TenThamSo,
        giaTri: Number(giaTri),
        phienBan: thamSo.PhienBan,
      })
    );
  };

  return (
    <form onSubmit={handleLuu} className="row g-3 align-items-center">
      <div className="col-auto">
        <label className="col-form-label fw-semibold" htmlFor="tran-tiep-nhan">
          Trần số lượng xe tiếp nhận tối đa / ngày:
        </label>
      </div>
      <div className="col-auto">
        <input
          id="tran-tiep-nhan"
          type="number"
          className="form-control"
          value={giaTri}
          onChange={(e) => setGiaTri(e.target.value)}
          min="1"
          required
        />
      </div>
      <div className="col-auto">
        <button type="submit" className="btn btn-primary">
          Lưu tham số
        </button>
      </div>
    </form>
  );
}
