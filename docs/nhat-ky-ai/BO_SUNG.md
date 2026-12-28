# Nhật ký AI · Các đợt bổ sung · Phạm Võ Khánh Hà

**Công cụ / mô hình:** Claude Code (CLI), Claude Opus 5.6

## 1. Prompt đã sử dụng

**Đợt 1, 25/12/2026** (câu chữ đã biên tập, theo bảng 9 của báo cáo; không phải nguyên văn):

- Sửa những chỗ mã nguồn khác đặc tả.
- Bổ sung phần mã còn thiếu để hoàn thiện hệ thống.

**Đợt 2, 28/12/2026** (nguyên văn, bỏ các câu không liên quan):

> vô check coi cái nào đúng

> viết script bổ sung đó luôn đi

> ủa xét hết nhánh coi còn thiếu gì để hoàn thành đồ án đi

> sửa luôn lỗi role alert rồi push lên

> ai cũng duyệt hết rồi, sửa cho đúng hết đi, sửa readme sao cho khi ai đó clone về làm theo là chạy được, sửa đúng hết đi

## 2. Mã nguồn AI đề xuất

| Đợt | Commit / file | Nội dung |
| - | - | - |
| 1 | `b1016f8`, `4271afc` | Đổi tên theo Spec 6.2; tách FN-06 và đăng nhập theo ba tầng; phiên trong cookie; tài khoản, nhật ký, sao lưu; script 04, 05 |
| 1 | `ba275b3`, `94cd2d6` | Trạng thái Chờ sửa, Đang sửa, Hoàn tất; tạm chặn đăng nhập sai; bảng `HOAN_TAT_SUA_CHUA` |
| 2 | `06_bo_sung_rang_buoc.sql` | Chỉ mục `PHIEU_SUA_CHUA(MaTiepNhan)`, 17 ràng buộc chặn chuỗi rỗng |
| 2 | `07_doi_soat.sql` | Truy vấn chỉ đọc, tìm chỗ lệch giữa số dư và chứng từ |
| 2 | `cec9dec` | Thêm `role="alert"` cho thông báo ở thu tiền, đăng nhập, báo cáo, nhật ký |
| 2 | `README.md`, `server/.env.example` | Viết lại phần cài đặt: phiên bản Node, bật TCP/IP, thứ tự script, `DB_SERVER`, lỗi thường gặp |
| 2 | `docs/truy-vet`, `docs/kiem-thu/BIEN_BAN_NGHIEM_THU.md` | Ma trận truy vết, mẫu biên bản nghiệm thu |

Ý tưởng chỉ mục, ràng buộc và truy vấn đối soát ở đợt 2 lấy từ nhánh `feature/database-setup` của Nguyễn Viết Khang, viết lại cho khớp CSDL trên `main`.

## 3. Phần giữ lại / chỉnh sửa / loại bỏ (đợt 2)

| Nội dung | Quyết định | Lý do |
| - | - | - |
| Chỉ mục, ràng buộc chuỗi rỗng, truy vấn đối soát | Giữ, viết lại | Spec mục 9 yêu cầu không rỗng; FN-02 lọc phiếu theo lượt |
| 3 trigger kiểm tra ngày | **Loại bỏ** | Ban đầu AI đề xuất lấy. Khi đọc repository thấy mã dùng `INSERT ... OUTPUT` không kèm `INTO`; SQL Server báo lỗi 334 nếu bảng có trigger. Đã thử và xác nhận. Tầng service đã kiểm tra các điều kiện này |
| Bảng `YEU_CAU_IDEMPOTENCY`, cột `HanhDong`, thư mục `server/src/dal` | Loại bỏ | Trùng vai trò nhưng khác tên với phần mã đang dùng |

## 4. Kết quả kiểm tra (AI chạy, đợt 2)

| Cách kiểm tra | Kết quả |
| - | - |
| `npm test`, `npm run lint`, `npm run build` | 47/47 đạt; không lỗi |
| Script 01 đến 04, 06, 07 và một lượt nghiệp vụ qua API, qua giao diện trên SQL Server 2022 | Đạt, xem [`TC_CSDL_BO_SUNG.md`](../kiem-thu/TC_CSDL_BO_SUNG.md) |

## 5. Phê duyệt của nhóm

| Phần | Người review | Quyết định | Ngày |
| - | - | - | - |
| Đợt 1: đồng bộ đặc tả (`b1016f8`, `4271afc`) | Các thành viên | Duyệt (theo mục 4.5 của báo cáo) | 25/12/2026 |
| Đợt 1: trạng thái lượt sửa, chặn đăng nhập sai (`ba275b3`) | Các thành viên | Duyệt | 28/12/2026 |
| Đợt 2: script 06, 07 | Các thành viên | Duyệt | 28/12/2026 |
| Đợt 2: sửa `role="alert"` (`cec9dec`) | Các thành viên | Duyệt | 28/12/2026 |
| Đợt 2: ma trận truy vết, mẫu biên bản | Các thành viên | Duyệt | 28/12/2026 |
| Đợt 2: hướng dẫn cài đặt trong README | | Chưa duyệt | |

Các dòng ngày 28/12/2026 ghi theo xác nhận của Phạm Võ Khánh Hà; nhóm duyệt ngoài GitHub nên Pull Request không có review.
