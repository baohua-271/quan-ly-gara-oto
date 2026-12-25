/** Một ô nhập có nhãn trên phiếu thu; truyền `children` để thay ô nhập mặc định. */
export default function TruongPhieuThu({ nhan, cot = 'col-6', children, ...thuocTinh }) {
  return (
    <div className={cot}>
      <label className="form-label small fw-semibold">{nhan}</label>
      {children || <input className="form-control" {...thuocTinh} />}
    </div>
  );
}
