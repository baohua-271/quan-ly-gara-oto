/** Dải thông báo kết quả thao tác ở đầu màn hình. */
export default function ThongBao({ thongBao }) {
  if (!thongBao.text) return null;
  return (
    <div className={`alert alert-${thongBao.type} py-2 d-print-none`} role="alert">
      {thongBao.text}
    </div>
  );
}
