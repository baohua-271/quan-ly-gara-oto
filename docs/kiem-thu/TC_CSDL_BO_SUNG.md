# CV-17 · Test case script 06, 07

Do AI (Claude Code) chạy ngày 28/12/2026 trên SQL Server 2022 (Developer, Linux), CSDL khởi tạo lại từ script 01. Ứng dụng kết nối bằng `gara_app`, gọi qua API, không qua giao diện.

| Mã | Tình huống | Kết quả |
| - | - | - |
| E2E-CSDL-01 | Script 07 khi mới chạy riêng script 01 → báo tồn bugi lưu 15, tính lại 17 | Đạt |
| E2E-CSDL-02 | Script 07 sau script 01 đến 04 → không có dòng lệch | Đạt |
| E2E-CSDL-03 | Script 06 khi có địa chỉ chỉ gồm dấu cách → lỗi 547 kèm tên ràng buộc, không thêm ràng buộc nào | Đạt |
| E2E-CSDL-04 | Script 06 chạy hai lần → đều 17 ràng buộc, 1 chỉ mục | Đạt |
| E2E-CSDL-05 | Thêm hiệu xe tên chỉ có dấu cách bằng SQL → CSDL từ chối | Đạt |
| E2E-CSDL-06 | `INSERT ... OUTPUT` vào bảng có trigger → lỗi 334, là lý do không dùng trigger | Đạt |
| E2E-CSDL-07 | Sau script 06: tiếp nhận `60A-678.90`, sửa 400.000, thu 150.000, nhập 5 bugi → nợ 250.000, tồn bugi 18 | Đạt |
| E2E-CSDL-08 | Trong lượt trên: nhận trùng ngày, địa chỉ rỗng, thu vượt nợ, kỹ thuật xem báo cáo → đều bị từ chối | Đạt |
| E2E-CSDL-09 | BM5.1 tháng 11 tổng 1.000.000; BM5.2 bugi 12 / +3 / 15 | Đạt |
| E2E-CSDL-10 | Script 07 sau cả lượt nghiệp vụ → không có dòng lệch | Đạt |

Các ca trên không chạy lại script 05 (phục hồi); lần diễn tập trước ghi ở [`TC_FN06.md`](TC_FN06.md).

## Chạy lại trên giao diện

Do AI (Claude Code) chạy ngày 28/12/2026 trên commit `95ec0bf` bằng Chromium tự động, SQL Server 2022, dữ liệu mẫu nạp lại từ đầu.

| Mã | Tình huống | Kết quả |
| - | - | - |
| E2E-UI-04 | Lượt nghiệp vụ của E2E-CSDL-07 và các tình huống từ chối, thao tác trên giao diện bằng đủ bốn vai trò; BM5.1, BM5.2 tháng 11 và nhật ký hiển thị đúng; không có lỗi JavaScript | Đạt |
| E2E-UI-05 | Thông báo lỗi ở đăng nhập, thu tiền, báo cáo, nhật ký có `role="alert"` (lỗi của báo cáo, nhật ký được giả lập) | Đạt, trước khi sửa thiếu thuộc tính này |
| E2E-UI-06 | Script 07 sau lượt trên giao diện → không có dòng lệch | Đạt |

Lần chạy đầu của E2E-UI-04 báo hỏng ở bước thu tiền do kịch bản tìm thông báo theo `role="alert"`; phiếu thu vẫn lưu đúng. Từ đó phát hiện thuộc tính bị thiếu.
