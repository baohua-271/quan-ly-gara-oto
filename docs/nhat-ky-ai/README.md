# CV-15 · Nhật ký Prompt & Báo cáo đánh giá sử dụng AI

**Người tổng hợp:** Phạm Võ Khánh Hà (23520414)

Theo nguyên tắc trong bảng phân công: **người trực tiếp dùng AI tự lưu bằng chứng** cho phần code mình đã kiểm tra. Người tổng hợp chỉ gom bằng chứng do các thành viên nộp, không viết thay.

## 1. Cách nộp bằng chứng

Mỗi thành viên tạo **một file cho mỗi module** trong thư mục này, đặt tên `<Ten>_<FN>.md` (ví dụ `KhanhHa_FN04_FN05.md`), theo mẫu ở mục 3. Nộp qua cùng PR với code của module.

## 2. Bảng tổng hợp

| Thành viên | Công việc | File bằng chứng | Công cụ AI | Trạng thái |
| - | - | - | - | - |
| Hứa Gia Bảo | CV-01, 05, 06, 07 (FN-06), 13, 16 | | | Chưa nộp |
| Nguyễn Viết Khang | CV-02, 03, 10 (FN-02) | | | Chưa nộp |
| Nguyễn Lê Hưng | CV-04, 08 (FN-01), 09 (FN-03) | | | Chưa nộp |
| Phạm Võ Khánh Hà | CV-11 (FN-04), CV-12 (FN-05) | [KhanhHa_FN04_FN05.md](KhanhHa_FN04_FN05.md) | Claude Code (Claude Opus 5.5, 5.6) | Đã nộp, chờ nhóm duyệt |

## 3. Mẫu file bằng chứng (5 mục bắt buộc)

```markdown
# Nhật ký AI · <FN> · <Họ tên>

**Công cụ / mô hình:** ...   **Thời gian:** ...   **Nhánh / commit:** ...

## 1. Prompt đã sử dụng
(Nguyên văn, theo thứ tự. Che mật khẩu, token, thông tin cá nhân.)

## 2. Mã nguồn AI đề xuất
(Liệt kê file/commit do AI sinh ra.)

## 3. Phần giữ lại / chỉnh sửa / loại bỏ
| Nội dung | Quyết định | Lý do | Người quyết định |

## 4. Kết quả kiểm tra và kiểm thử
(Lệnh đã chạy, kết quả, test thủ công đã tự làm.)

## 5. Nhận xét, đánh giá và phê duyệt của nhóm
(Nhóm điền khi review PR.)
```

## 4. Báo cáo đánh giá hiệu quả AI (điền sau khi đủ bằng chứng)

| Tiêu chí | FN-01 | FN-02 | FN-03 | FN-04 | FN-05 | FN-06 |
| - | - | - | - | - | - | - |
| Tỷ lệ code AI được giữ lại | | | | | | |
| Số lỗi AI gây ra được phát hiện khi review/test | | | | 1 nghiêm trọng (C4), 3 nhỏ | | |
| Số lỗi lọt đến khi test E2E | | | | Chưa chạy E2E | | |
| Mức độ đúng đặc tả (đối chiếu Design-to-Code) | | | | | | |

**Nhận xét chung:** *(người tổng hợp viết sau khi có đủ dữ liệu của 4 thành viên)*
