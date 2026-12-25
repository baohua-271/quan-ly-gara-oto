# API Contract · FN-04 Lập phiếu thu tiền & FN-05 Báo cáo tháng

**Người phụ trách:** Phạm Võ Khánh Hà (23520414) · CV-11, CV-12
**Base URL:** `http://localhost:5000/api/v1` · **Phiên:** cookie `gara_phien` (HttpOnly) do `POST /auth/login` đặt

Mọi phản hồi theo khuôn chung:

```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "errorCode": "MA_LOI", "message": "Thông báo tiếng Việt", "data": { } }
```

`data` ở phản hồi lỗi chỉ có khi lỗi kèm số liệu cần hiển thị (ví dụ số nợ mới nhất).
Lỗi phân quyền do `auth.middleware.js` trả về: `401` (chưa đăng nhập/hết phiên), `403` (sai vai trò).

---

## 1. FN-04 · `/phieu-thu-tien`

| Method | Endpoint | Vai trò | Mục đích |
| - | - | - | - |
| GET | `/phieu-thu-tien/xe?bienSo=51A-123.45` | ThuNgan, QuanLy | Tìm hồ sơ xe cần thu (so khớp biển số, bỏ qua hoa/thường, khoảng trắng, `-`, `.`) |
| GET | `/phieu-thu-tien/xe/:maXe` | ThuNgan, QuanLy | Thông tin BM4 của xe + lịch sử phiếu thu |
| GET | `/phieu-thu-tien/:maPhieuThu` | ThuNgan, QuanLy | Đọc lại một phiếu đã ghi sổ (in/tải lại – chỉ đọc) |
| POST | `/phieu-thu-tien` | **ThuNgan** | Lập phiếu thu (Quản lý chỉ được xem – Spec 1.2) |

### 1.1. GET `/phieu-thu-tien/xe/:maXe` – 200

```json
{
  "success": true,
  "data": {
    "xe": {
      "maXe": 1, "bienSo": "51A-123.45", "maHieuXe": 1, "tenHieuXe": "Toyota",
      "tenChuXe": "Nguyễn Thị Lan", "dienThoai": "0909123456", "diaChi": "Quận 1, TP. Hồ Chí Minh",
      "email": "lan.nguyen@example.com", "ngayChotNo": "2026-10-01", "tienNo": 150000
    },
    "lichSuThu": [ { "maPhieuThu": 1, "ngayThuTien": "2026-11-10", "soTienThu": 350000, "...": "..." } ]
  }
}
```

### 1.2. POST `/phieu-thu-tien`

**Request**

| Trường | Kiểu | Bắt buộc | Quy tắc |
| - | - | - | - |
| `khoaYeuCau` | string UUID | Có | Sinh một lần cho mỗi phiếu đang soạn. Giữ nguyên khi bấm lưu lại sau lỗi mạng. |
| `maXe` | số nguyên | Có | > 0 |
| `ngayThuTien` | `YYYY-MM-DD` | Có | Ngày có thật, không ở tương lai (giờ gara), không trước `ngayChotNo` |
| `soTienThu` | số nguyên đồng | Có | `0 < soTienThu ≤ nợ hiện tại` (QĐ4), kiểm tra lại trên số nợ đã khóa |
| `emailApDung` | string | Không | Không gửi → dùng email hồ sơ; `""` → không có email; có giá trị → đúng định dạng, ≤ 254 ký tự |
| `ghiChu` | string | Không | ≤ 500 ký tự |

```json
{
  "khoaYeuCau": "9b2f1c3e-1d2a-4b5c-8d9e-0f1a2b3c4d5e",
  "maXe": 1,
  "ngayThuTien": "2026-11-10",
  "soTienThu": 350000,
  "emailApDung": "lan.nguyen@example.com",
  "ghiChu": "Thu một phần công nợ"
}
```

**Response**

- `201` – ghi sổ mới. `200` – gửi lặp cùng khóa, cùng nội dung: trả lại đúng phiếu đã lưu, không trừ nợ lần hai (`data.isGuiLap = true`).

```json
{
  "success": true,
  "message": "Lập phiếu thu tiền thành công!",
  "data": {
    "maPhieuThu": 2, "maXe": 1, "ngayThuTien": "2026-11-10",
    "soTienThu": 350000, "noTruocThu": 500000, "noSauThu": 150000,
    "bienSoApDung": "51A-123.45", "chuXeApDung": "Nguyễn Thị Lan",
    "dienThoaiApDung": "0909123456", "emailApDung": "lan.nguyen@example.com",
    "ghiChu": "Thu một phần công nợ", "nguoiThu": "Hứa Gia Bảo (Thu ngân)", "isGuiLap": false
  }
}
```

**Mã lỗi**

| HTTP | errorCode | Khi nào | Client nên làm |
| - | - | - | - |
| 400 | `THIEU_KHOA_YEU_CAU` | Thiếu/sai UUID | Sinh khóa mới |
| 400 | `DU_LIEU_KHONG_HOP_LE` | `maXe` sai | – |
| 400 | `SO_TIEN_THU_KHONG_HOP_LE` | ≤ 0, số lẻ, không phải số | Sửa số tiền |
| 400 | `NGAY_THU_KHONG_HOP_LE` | Sai định dạng/ngày không có thật | – |
| 400 | `NGAY_THU_TRONG_TUONG_LAI` | Ngày thu > hôm nay | – |
| 400 | `NGAY_THU_TRUOC_NGAY_CHOT_NO` | Ngày thu < ngày chốt nợ | – |
| 400 | `EMAIL_KHONG_HOP_LE`, `GHI_CHU_QUA_DAI` | Sai định dạng / quá dài | – |
| 404 | `KHONG_TIM_THAY_XE` | Không có hồ sơ | – |
| 409 | `XE_KHONG_CON_NO` | Nợ = 0. `data.tienNoHienTai` | Tải lại số nợ |
| 409 | `SO_TIEN_THU_VUOT_CONG_NO` | Vượt nợ mới nhất (vd quầy khác vừa thu). `data.tienNoHienTai` | Tải lại số nợ, giữ nội dung |
| 409 | `KHOA_YEU_CAU_DA_DUNG` | Cùng khóa nhưng nội dung khác | Tải lại xe, sinh khóa mới |
| 409 | `GIAO_DICH_XUNG_DOT`, `YEU_CAU_DANG_XU_LY` | Deadlock/hết thời gian chờ/đang xử lý | Bấm lưu lại **với cùng khóa** |

### 1.3. Trình tự ghi sổ (SD-04)

Trong **một** `sql.Transaction` (READ COMMITTED), thứ tự lấy khóa yêu cầu → hồ sơ xe (Spec 8.2):

1. `YEU_CAU_GHI_SO WITH (UPDLOCK, HOLDLOCK)` theo (MaTK, `LAP_PHIEU_THU`, khóa): có rồi → cùng mã băm thì trả kết quả cũ, khác thì từ chối.
2. `HO_SO_XE WITH (UPDLOCK, HOLDLOCK)` → đọc `TienNo` mới nhất.
3. Kiểm tra ngày thu và QĐ4.
4. `INSERT PHIEU_THU_TIEN` (NoTruocThu + bản chụp) → `UPDATE HO_SO_XE SET TienNo = TienNo − SoTienThu` → `INSERT NHAT_KY_KIEM_TOAN` → `INSERT YEU_CAU_GHI_SO` → `COMMIT`.
5. Lỗi bất kỳ → `ROLLBACK`, sau đó ghi nhật ký `TuChoi`/`Loi` ngoài giao dịch.

---

## 2. FN-05 · `/bao-cao` (chỉ **QuanLy**)

| Method | Endpoint | Biểu mẫu |
| - | - | - |
| GET | `/bao-cao/doanh-so?thang=11&nam=2026` | BM5.1 Doanh số sửa chữa theo hiệu xe |
| GET | `/bao-cao/ton-kho?thang=11&nam=2026` | BM5.2 Tồn vật tư phụ tùng |

Kỳ báo cáo `[tuNgay, denNgay)` = từ ngày 01 đến **trước** ngày 01 tháng sau. Dữ liệu đọc trong một ảnh chụp SNAPSHOT (khi CSDL đã chạy `03_bang_ky_thuat.sql`), không dùng NOLOCK.

| HTTP | errorCode | Khi nào |
| - | - | - |
| 400 | `KY_BAO_CAO_KHONG_HOP_LE` | Tháng ngoài 1–12, năm < 2000, không phải số |
| 400 | `KY_BAO_CAO_TUONG_LAI` | Tháng/năm sau tháng hiện tại |

### 2.1. BM5.1 – 200

```json
{
  "success": true,
  "data": {
    "thang": 11, "nam": 2026, "tuNgay": "2026-11-01", "denNgay": "2026-12-01",
    "tongDoanhThu": 1000000, "tongSoLuotSua": 2, "tongTyLe": 100,
    "danhSach": [
      { "stt": 1, "maHieuXe": 1, "tenHieuXe": "Toyota", "soLuotSua": 1, "thanhTien": 400000, "tyLe": 40 },
      { "stt": 2, "maHieuXe": 6, "tenHieuXe": "Ford", "soLuotSua": 1, "thanhTien": 600000, "tyLe": 60 }
    ]
  }
}
```

- `soLuotSua` = số phiếu sửa; `thanhTien` = tổng `PHIEU_SUA_CHUA.TongTien` (mỗi phiếu một lần); nhóm theo `MaHieuXeApDung`.
- `tyLe` là phần trăm 2 chữ số thập phân, làm tròn theo phần dư lớn nhất để tổng đúng 100; tổng 0 → mọi tỷ lệ 0.

### 2.2. BM5.2 – 200

```json
{
  "success": true,
  "data": {
    "thang": 11, "nam": 2026, "tuNgay": "2026-11-01", "denNgay": "2026-12-01",
    "soVatTuThieuDuLieu": 0,
    "danhSach": [
      {
        "stt": 1, "maVatTu": 1, "tenVatTu": "Bugi đánh lửa Iridium", "donViTinh": "Chiếc",
        "ngayChotTon": "2026-10-01", "trangThaiHoatDong": true, "hasDuLieu": true, "isMocChotTrongKy": false,
        "tonDau": 12, "nhapTrongKy": 5, "xuatTrongKy": 2, "phatSinh": 3, "tonCuoi": 15
      }
    ]
  }
}
```

- `hasDuLieu = false` khi ngày chốt tồn sau kỳ báo cáo: các số liệu là `null` (không tự điền 0).
- `isMocChotTrongKy = true` khi ngày chốt nằm trong tháng: `tonDau` là tồn mở đầu tại mốc.
