# CV-14 · Ma trận truy vết yêu cầu → thiết kế → mã nguồn → kiểm thử

Bản tổng hợp do AI (Claude Code) soạn ngày 28/12/2026 từ mã nguồn và tài liệu kiểm thử, các thành viên đã duyệt (ghi nhận ngày 28/12/2026).

- Mã FR, BR, NFR, TC lấy theo Spec 11.1. Spec chỉ liên kết các mã này với từng FN và không có mô tả gốc của từng TC, nên bảng truy vết theo FN, không gán từng mã cho từng test.
- Mã `TC-FN…`, `TC-TK…`, `TC-DN…`, `TC-SL…` là test tự động trong `server/tests`. Mã `E2E-…` là ca chạy trên SQL Server, kết quả ở [`docs/kiem-thu`](../kiem-thu).
- `tiepNhan.*` nghĩa là bộ file routes, controller, service, repo cùng tên trong `server/src`.

## 1. Chức năng

| FN, căn cứ | Mã trong Spec 11.1 | Thiết kế | Mã nguồn | Kiểm thử |
| - | - | - | - | - |
| **FN-01** · BM1, QĐ1 | FR-001, 002 · BR-001, 002 · NFR-006 · TC-01, 02, 11 | AD-01, SD-01, State 1 · `HO_SO_XE`, `TIEP_NHAN_XE`, `THAM_SO` | `ManHinhTiepNhanXe`, `tiepNhan.*` | TC-FN01-01 đến TC-FN01-04 · E2E-01-01 đến E2E-01-08 |
| **FN-02** · BM2, QĐ2 | FR-003, 004, 012, 013 · BR-003, 004, 006, 009 · NFR-004 · TC-03, 04, 13, 14 | AD-02, SD-02, State 1, 2, 3 · `PHIEU_SUA_CHUA`, `CT_PHIEU_SUA_CHUA`, `VAT_TU_PHU_TUNG`, `HO_SO_XE` | `ManHinhPhieuSuaChua`, `suaChua.*` | TC-FN02-01 đến TC-FN02-06 · E2E-02-01 đến E2E-02-13 |
| **FN-03** · BM3 | FR-005, 014 · BR-001 · NFR-001 · TC-05 | AD-03, SD-03 · `HO_SO_XE`, `HIEU_XE` | `ManHinhTraCuuXe`, `traCuu.*` | TC-FN03-01 đến TC-FN03-07 · E2E-03-01 đến E2E-03-05 · đo hiệu năng trong `TC_FN01_FN02_FN03.md` mục 3 |
| **FN-04** · BM4, QĐ4 | FR-006, 007, 012, 013 · BR-005, 009 · NFR-004, 006 · TC-06, 12, 13 | AD-04, SD-04, State 2 · `PHIEU_THU_TIEN`, `HO_SO_XE` | `ManHinhPhieuThuTien`, `thuTien.*` | TC-FN04-01 đến TC-FN04-18 · E2E-04-01 đến E2E-04-12 |
| **FN-05** · BM5.1, BM5.2 | FR-008, 009 · BR-006, 009 · NFR-002, 009 · TC-07, 08 | AD-05, SD-05 · `PHIEU_SUA_CHUA`, `CT_PHIEU_SUA_CHUA`, `PHIEU_NHAP_VAT_TU`, `VAT_TU_PHU_TUNG` | `ManHinhBaoCaoThang`, `baoCao.*` | TC-FN05-01 đến TC-FN05-10 · E2E-05-01 đến E2E-05-08 |
| **FN-06** · QĐ6 | FR-010, 011 · BR-002, 003, 007, 008 · NFR-002, 008, 010 · TC-09, 10, 14 | AD-06, SD-06, State 3 · `THAM_SO`, `HIEU_XE`, `VAT_TU_PHU_TUNG`, `TIEN_CONG`, `PHIEU_NHAP_VAT_TU` | `ManHinhQuanLyDanhMuc`, `quanLyDanhMuc.*` | TC-FN06-01 đến TC-FN06-05 · E2E-06-01 đến E2E-06-17 |

## 2. Yêu cầu chung

| Yêu cầu (mục trong Spec) | Mã nguồn | Kiểm thử |
| - | - | - |
| Ghi cùng thành công hoặc cùng hoàn tác (8.1) | `ghiSo.service.js`, `thuTien.service.js` | TC-FN04-10 · E2E-02-07, E2E-04-10 |
| Chống gửi lặp (8.2) | Bảng `YEU_CAU_GHI_SO`, `ghiSo.service.js`, `useGhiSo.js` | TC-FN04-08, TC-FN04-09 · E2E-01-06, E2E-02-08, E2E-04-12, E2E-06-16 |
| Nhiều người ghi đồng thời (8.2) | `UPDLOCK, HOLDLOCK` trong các repository | E2E-01-04, E2E-02-06, E2E-04-11, E2E-06-14 |
| Nhật ký kiểm toán, không sửa được (8.3) | `nhatKy.*`, `ManHinhNhatKy`, script 04 | TC-FN04-12 · E2E-NK-01, E2E-NK-02, E2E-QT-01 |
| Phân quyền bốn vai trò tại máy chủ (1.2, 6.4) | `auth.middleware.js`, các file routes | TC-TK-05 · E2E-01-08, E2E-02-09, E2E-04-09, E2E-05-06, E2E-06-04 |
| Phiên và mật khẩu (6.4) | `config/phien.js`, `taiKhoan.*`, `chanDangNhap.js` | TC-TK-01, TC-TK-02, TC-TK-04, TC-DN-01, TC-DN-02 · E2E-PH-01, E2E-PH-02, E2E-DN-01 |
| Quản trị tài khoản (1.2) | `ManHinhTaiKhoan`, `taiKhoan.*` | TC-TK-03 · E2E-TK-01, E2E-TK-02 |
| Sao lưu và phục hồi (6.4) | `saoLuu.*`, script 05 | TC-SL-01 · diễn tập trong `TC_FN06.md` |
| Trạng thái lượt sửa (5.3) | Bảng `HOAN_TAT_SUA_CHUA`, `suaChua.service.js` | TC-FN02-06 · E2E-02-10 đến E2E-02-13 |
| Ràng buộc, số dư khớp chứng từ (7.5, mục 9) | Script 01, 03, 06, 07 | E2E-LC-02 · E2E-CSDL-01 đến E2E-CSDL-10 |

## 3. Điểm còn hở

| Nội dung | Hiện trạng |
| - | - |
| Câu SQL tra cứu FN-03 | Test tự động dùng repository giả; câu SQL chỉ được kiểm trên SQL Server |
| Phục hồi trong 4 giờ (6.4) | Mới thử với CSDL mẫu, chưa thử dữ liệu lớn |
| Hiệu năng tra cứu | Đo khi client và server cùng một máy, chưa tính độ trễ mạng |
| Người dùng tự kiểm thử | Chờ nhóm điền [`BIEN_BAN_NGHIEM_THU.md`](../kiem-thu/BIEN_BAN_NGHIEM_THU.md) |
