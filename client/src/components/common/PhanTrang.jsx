export default function PhanTrang({ trang, tongTrang, isDangTai, onChuyenTrang }) {
  return (
    <div className="d-flex justify-content-end align-items-center gap-2">
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary"
        disabled={isDangTai || trang <= 1}
        onClick={() => onChuyenTrang(trang - 1)}
      >
        Trang trước
      </button>
      <span>
        Trang {trang} / {tongTrang}
      </span>
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary"
        disabled={isDangTai || trang >= tongTrang}
        onClick={() => onChuyenTrang(trang + 1)}
      >
        Trang sau
      </button>
    </div>
  );
}
