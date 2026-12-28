# CV-17 · Biên bản nghiệm thu kiểm thử

> **Mẫu chưa điền.** Mỗi người tự chạy phần mình trên giao diện rồi ghi kết quả thật. Không chép kết quả của lần AI chạy.

**Ngày kiểm thử:** ……………  **Commit kiểm thử** (`git rev-parse --short HEAD`): ……………  **Máy, phiên bản SQL Server:** ……………

## 1. Chuẩn bị

- [ ] Sao lưu CSDL cũ nếu cần giữ. Script 01 **xóa** CSDL `QuanLyGaraOto` đang có.
- [ ] Chạy script 01, 02, 03, 04, 06 theo README. Script 06 trả về 17 ràng buộc, 1 chỉ mục.
- [ ] Chạy script 07: không có dòng nào.
- [ ] Mở server, client. Mật khẩu các tài khoản mẫu là `123456`.

Làm **đúng thứ tự** dưới đây vì số liệu nối tiếp nhau. "Hôm nay" là ngày chạy thử.

## 2. Luồng chính

| # | Người thử | Tài khoản | Thao tác | Kết quả mong đợi | Kết quả thật | Đạt / Không |
| - | - | - | - | - | - | - |
| 1 | Hưng | `tiepnhan1` | Tiếp nhận xe mới `60a 678 90`, Toyota, đủ thông tin chủ xe, hôm nay | Tạo hồ sơ `60A-678.90` | | |
| 2 | Hưng | `tiepnhan1` | Tiếp nhận lại đúng xe đó, hôm nay | Bị từ chối | | |
| 3 | Hưng | `tiepnhan1` | Tra cứu hiệu Toyota, chủ xe có chữ "Lan" | Có `51A-123.45`, nợ 150.000 | | |
| 4 | Khang | `kythuat1` | Lập phiếu cho `60A-678.90`: dòng 1 dùng 100 bugi | Báo không đủ tồn kho, không lưu | | |
| 5 | Khang | `kythuat1` | Sửa lại: dòng 1 dùng 2 bugi, công thay bugi 60.000; dòng 2 không vật tư, công kiểm tra điện 100.000 | Lưu được, tổng 400.000 | | |
| 6 | Khang | `kythuat1` | Xác nhận hoàn tất lượt sửa | Chuyển Hoàn tất, không lập thêm phiếu được | | |
| 7 | Khánh Hà | `thungan1` | Thu `60A-678.90` số tiền 400.001 | Bị từ chối vì vượt nợ | | |
| 8 | Khánh Hà | `thungan1` | Thu 150.000 | Lưu được, còn nợ 250.000 | | |
| 9 | Khánh Hà | `admin` | Báo cáo tháng 11/2026, BM5.1 | Toyota 400.000 (40,00%), Ford 600.000 (60,00%) | | |
| 10 | Khánh Hà | `admin` | Báo cáo tháng 11/2026, BM5.2, dòng bugi | Tồn đầu 12, phát sinh +3, tồn cuối 15 | | |
| 11 | Bảo | `admin` | Nhập kho 5 bugi, giá 80.000 | Tồn bugi thành 18, giá bán vẫn 120.000 | | |
| 12 | Bảo | `admin` | Đổi giới hạn tiếp nhận thành 1, rồi `tiepnhan1` nhận xe khác hôm nay | Bị từ chối vì đủ số xe. Sau đó đổi lại 30 | | |
| 13 | Bảo | `kythuat1` | Gõ thẳng địa chỉ `/bao-cao` | Báo không có quyền | | |
| 14 | Bảo | `admin` | Mở Nhật ký kiểm toán | Có các thao tác ở trên, không có nút sửa hoặc xóa | | |
| 15 | Cả nhóm | SSMS | Chạy lại script 07 | Không có dòng nào | | |

## 3. Lỗi phát hiện

| # | Bước | Mô tả | Người sửa | Commit sửa | Thử lại |
| - | - | - | - | - | - |
| | | | | | |

## 4. Kết luận và xác nhận

Kết luận: ☐ Nghiệm thu  ☐ Nghiệm thu có điều kiện  ☐ Chưa nghiệm thu

| Thành viên | MSSV | Phần đã tự thử | Ngày | Xác nhận |
| - | - | - | - | - |
| Hứa Gia Bảo | 23520099 | | | |
| Nguyễn Viết Khang | 23520700 | | | |
| Nguyễn Lê Hưng | 23520567 | | | |
| Phạm Võ Khánh Hà | 23520414 | | | |
