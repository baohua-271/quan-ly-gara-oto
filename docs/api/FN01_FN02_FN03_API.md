# API · FN-01, FN-02, FN-03

Tiền tố `/api/v1`, phiên trong cookie `gara_phien` (HttpOnly) do `POST /auth/login` đặt, trình duyệt tự gửi kèm. Kết quả đúng: `{ success: true, data, message }`; lỗi: `{ success: false, errorCode, message }`.

| Method | Đường dẫn | Vai trò | Việc |
| - | - | - | - |
| GET | `/tiep-nhan?ngay=YYYY-MM-DD` | TiepNhan, QuanLy | Các lượt trong ngày và giới hạn |
| GET | `/tiep-nhan/xe?bienSo=` | TiepNhan, QuanLy | Tìm hồ sơ xe cũ |
| POST | `/tiep-nhan` | TiepNhan | Ghi lượt tiếp nhận |
| GET | `/phieu-sua-chua/danh-muc` | KyThuat, QuanLy | Vật tư, tiền công đang dùng |
| GET | `/phieu-sua-chua/luot-tiep-nhan?bienSo=` | KyThuat, QuanLy | Các lượt để chọn, kèm `trangThai`: `ChoSua`, `DangSua`, `HoanTat` |
| GET | `/phieu-sua-chua?maTiepNhan=` | KyThuat, QuanLy | Các phiếu của một lượt |
| GET | `/phieu-sua-chua/:maPhieu` | KyThuat, QuanLy | Một phiếu và chi tiết |
| POST | `/phieu-sua-chua` | KyThuat | Ghi phiếu, cộng nợ, trừ kho |
| POST | `/phieu-sua-chua/luot-tiep-nhan/:maTiepNhan/hoan-tat` | KyThuat | Xác nhận hoàn tất lượt sửa |
| GET | `/tra-cuu/xe?bienSo=&maHieuXe=&tenChuXe=&conNo=&trang=` | Cả bốn vai trò | Tra cứu, 20 dòng mỗi trang |

## Body của POST

`/tiep-nhan`:

```json
{ "khoaYeuCau": "<UUID>", "ngayTiepNhan": "2026-12-25", "bienSo": "60A-678.90", "maHieuXe": 1,
  "tenChuXe": "Lê Minh Anh", "dienThoai": "0987654321", "diaChi": "Đồng Nai", "email": "", "ghiChu": "" }
```

`/phieu-sua-chua` (dòng chỉ có tiền công: `maVatTu` là `null`, `soLuong` và `donGiaApDung` bằng 0):

```json
{ "khoaYeuCau": "<UUID>", "maTiepNhan": 1, "ngaySuaChua": "2026-12-25", "ghiChu": "",
  "chiTiet": [{ "noiDung": "Thay bugi", "maVatTu": 1, "soLuong": 2, "donGiaApDung": 120000, "maTienCong": 1, "tienCongApDung": 60000 }] }
```

Ghi mới trả 201. Gửi lại cùng khóa và cùng nội dung trả 200 với kết quả cũ, không ghi thêm.

## Mã lỗi

| Nhóm | `errorCode` |
| - | - |
| Dữ liệu vào | `DU_LIEU_KHONG_HOP_LE`, `BIEN_SO_KHONG_HOP_LE`, `DIEN_THOAI_KHONG_HOP_LE`, `EMAIL_KHONG_HOP_LE`, `NGAY_TRONG_TUONG_LAI`, `THIEU_KHOA_YEU_CAU` |
| FN-01 | `XE_DA_TIEP_NHAN_TRONG_NGAY`, `VUOT_GIOI_HAN_TIEP_NHAN`, `HIEU_XE_KHONG_HOP_LE` |
| FN-02 | `PHIEU_RONG`, `NGAY_SUA_TRUOC_NGAY_NHAN`, `NGAY_SUA_TRUOC_MOC`, `DANH_MUC_KHONG_HOP_LE`, `KHONG_DU_TON_KHO`, `GIA_DA_THAY_DOI`, `SO_TIEN_QUA_LON`, `KHONG_TIM_THAY_LUOT`, `KHONG_TIM_THAY_PHIEU` |
| Ghi sổ | `KHOA_YEU_CAU_DA_DUNG`, `GIAO_DICH_XUNG_DOT` |

Trạng thái lượt sửa (409): `CHUA_CO_PHIEU` khi xác nhận hoàn tất lượt chưa có phiếu; `LUOT_DA_HOAN_TAT` khi lập thêm phiếu hoặc xác nhận lại.
