# CV-15 · Nhật ký Prompt & Báo cáo đánh giá sử dụng AI

**Người tổng hợp:** Phạm Võ Khánh Hà (23520414)

Theo nguyên tắc trong bảng phân công: **người trực tiếp dùng AI tự lưu bằng chứng** cho phần code mình đã kiểm tra. Người tổng hợp chỉ gom bằng chứng do các thành viên nộp, không viết thay.

## 1. Cách nộp bằng chứng

Mỗi thành viên tạo **một file cho mỗi module** trong thư mục này, đặt tên `<Ten>_<FN>.md` (ví dụ `KhanhHa_FN04_FN05.md`), theo mẫu ở mục 3. Nộp qua cùng PR với code của module.

## 2. Bảng tổng hợp

| Thành viên | Công việc | File bằng chứng | Công cụ AI | Trạng thái |
| - | - | - | - | - |
| Hứa Gia Bảo | CV-01, 05, 06, 07 (FN-06), 13, 16 | | | Chưa nộp |
| Nguyễn Viết Khang | CV-02, 03 | | | Chưa nộp |
| Nguyễn Lê Hưng | CV-04 | | | Chưa nộp |
| Phạm Võ Khánh Hà (dùng AI làm thay) | CV-08 (FN-01), CV-09 (FN-03) của Hưng; CV-10 (FN-02) của Khang | [KhanhHa_FN01_FN02_FN03.md](KhanhHa_FN01_FN02_FN03.md) | Claude Code (Claude Opus 5.6) | Đã nộp; Hưng, Khang đã duyệt (Khánh Hà báo lại 25/12/2026) |
| Phạm Võ Khánh Hà | CV-11 (FN-04), CV-12 (FN-05) | [KhanhHa_FN04_FN05.md](KhanhHa_FN04_FN05.md) | Claude Code (Claude Opus 5.5, 5.6) | Đã nộp; Bảo đã duyệt (Khánh Hà báo lại 25/12/2026) |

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
| Tỷ lệ code AI được giữ lại | Chưa đo; mã do AI sinh | Chưa đo; mã do AI sinh | Chưa đo; mã do AI sinh | Chưa đo. Mã do AI sinh, chỉnh qua các commit `34990db`, `31f4da2`, `4b0ea0e`; chưa ghi nhận phần Khánh Hà tự sửa | Như FN-04 | |
| Số lỗi AI gây ra được phát hiện khi review/test | Không ghi nhận | Không ghi nhận | Không ghi nhận | 1 nghiêm trọng (C4), 3 nhỏ | | |
| Số lỗi lọt đến khi test E2E | 0 (8/8 ca đạt, AI chạy) | 0 (9/9 ca đạt, AI chạy) | 0 (5/5 ca đạt, AI chạy) | 1 lỗi hiển thị (ô số tiền bị cắt chữ), đã sửa; 12/12 ca đạt, AI chạy 25/12/2026 | 0 (8/8 ca đạt, AI chạy 25/12/2026) | |
| Mức độ đúng đặc tả (đối chiếu Design-to-Code) | Đúng các yêu cầu đã đối chiếu; D1–D3 đã duyệt | Đúng các yêu cầu đã đối chiếu; D4–D6 đã duyệt | Đúng các yêu cầu đã đối chiếu; D7 đã duyệt | Đúng các yêu cầu đã đối chiếu; khác biệt C1, C2, C3, C5, C6 chờ nhóm duyệt | Đúng các yêu cầu đã đối chiếu; khác biệt C4, C7–C11 chờ nhóm duyệt | |

**Nhận xét riêng FN-04, FN-05** *(AI soạn từ số liệu trong nhật ký, chờ Khánh Hà xác nhận)*:

- Hữu ích: dựng nhanh đủ các tầng theo đặc tả, kèm test cho các tình huống dễ bỏ sót như hai quầy cùng thu, gửi lặp và ROLLBACK.
- Hạn chế: bản đầu để rò rỉ mức cô lập SNAPSHOT trên kết nối dùng chung, đặt tên chưa đúng guideline, component quá dài và tự đoán nghĩa một số NFR. Các lỗi này chỉ lộ ra khi được yêu cầu rà soát lại.
- Bài học: test giả lập chưa đủ, cần chạy trên SQL Server thật để kiểm chứng khóa và giao dịch; người phụ trách vẫn phải tự đọc và chạy lại.

**Nhận xét chung:** *(người tổng hợp viết sau khi có đủ dữ liệu của 4 thành viên)*
