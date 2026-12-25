/** Ô nhập trên một dòng form, dùng gợi ý thay cho nhãn. */
export default function ONhap({ cot, form, ten, onDoi, ...thuocTinh }) {
  return (
    <div className={cot}>
      <input
        className="form-control"
        aria-label={thuocTinh.placeholder || thuocTinh.title}
        value={form[ten]}
        onChange={(e) => onDoi({ ...form, [ten]: e.target.value })}
        {...thuocTinh}
      />
    </div>
  );
}
