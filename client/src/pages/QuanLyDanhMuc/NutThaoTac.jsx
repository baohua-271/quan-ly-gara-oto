/**
 * Sửa tên, sửa giá và ngừng dùng cho một dòng danh mục.
 * @param {(thayDoi: object) => Promise<boolean>} capNhat Gửi các trường thay đổi của dòng này
 */
export default function NutThaoTac({ ten, truongTen, gia, truongGia, isHoatDong, capNhat }) {
  const handleSuaTen = () => {
    const tenMoi = window.prompt(`Nhập tên mới cho "${ten}":`, ten);
    if (tenMoi !== null && tenMoi.trim() !== ten) capNhat({ [truongTen]: tenMoi });
  };
  const handleSuaGia = () => {
    const giaMoi = window.prompt(`Nhập đơn giá mới cho "${ten}" (VND):`, gia);
    if (giaMoi !== null) capNhat({ [truongGia]: giaMoi });
  };

  return (
    <div className="d-flex gap-1 flex-shrink-0">
      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleSuaTen}>
        Sửa tên
      </button>
      {truongGia && (
        <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleSuaGia}>
          Sửa giá
        </button>
      )}
      <button
        type="button"
        className={`btn btn-sm ${isHoatDong ? 'btn-outline-danger' : 'btn-outline-success'}`}
        onClick={() => capNhat({ trangThai: !isHoatDong })}
      >
        {isHoatDong ? 'Ngừng dùng' : 'Kích hoạt'}
      </button>
    </div>
  );
}
