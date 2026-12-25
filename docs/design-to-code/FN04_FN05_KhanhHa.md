# CV-14 · Báo cáo Design-to-Code · FN-04 & FN-05

**Người phụ trách module:** Phạm Võ Khánh Hà (23520414) · CV-11, CV-12
**Nhánh:** `feature/fn04-fn05-thu-tien-bao-cao`
**Căn cứ đối chiếu:** Đặc tả tổng hợp `Quan_Ly_Gara_Oto.md` (mục 3.4, 4.1–4.3, 6.2–6.4, 7.5, 8, 9.4, 9.10, 10.1, 11), AD-04/SD-04, AD-05/SD-05, State 2, CODE_GUIDELINE.

> Bản nháp do người phụ trách module soạn. Cột "Cách nhóm xử lý" ở mục 4 ghi **đề xuất** cho đến khi nhóm thống nhất trong buổi review PR.

---

## 1. Ánh xạ BCE → mã nguồn

| BCE (Spec 6.2) | FN-04 | FN-05 |
| - | - | - |
| Boundary | `client/src/pages/ThuTien/ManHinhPhieuThuTien.jsx` (+ các component `KhungTimXe`, `FormPhieuThu`, `BangLichSuThu`, `PhieuThuDaLuu` và hook `useXeThuTien`, `useLuuPhieuThu`) | `client/src/pages/BaoCao/ManHinhBaoCaoThang.jsx` (+ `FormKyBaoCao.jsx`, `BangDoanhSo.jsx`, `BangTonKho.jsx`, hook `useBaoCaoThang`) |
| Control | `thuTien.controller.js`, `thuTien.service.js` (`ThuTienController`) | `baoCao.controller.js`, `baoCao.service.js` (`BaoCaoController`) |
| Entity | `thuTien.repo.js`, `nhatKy.repo.js` → `HO_SO_XE`, `PHIEU_THU_TIEN` | `baoCao.repo.js` → `PHIEU_SUA_CHUA`, `CT_PHIEU_SUA_CHUA`, `VAT_TU_PHU_TUNG`, `PHIEU_NHAP_VAT_TU` |

| Phương thức UML | Hiện thực |
| - | - |
| `ThuTienController.lapPhieuThu()` | `thuTienService.lapPhieuThu()` |
| `ThuTienController.kiemTraSoTienThu()` / `PHIEU_THU_TIEN.kiemTraSoTienThu()` | `kiemTraSoTienThu(soTienThu, noTruocThu)` |
| `PHIEU_THU_TIEN.tinhNoSauThu()` | `tinhNoSauThu()` + cột PERSISTED `NoSauThu` |
| `ThuTienController.capNhatCongNo()` | `thuTienRepo.capNhatCongNo()` trong cùng giao dịch |
| `HO_SO_XE.congNoHienTai()` | `thuTienRepo.khoaHoSoXe()` (đọc `TienNo` dưới UPDLOCK, HOLDLOCK) |
| `BaoCaoController.lapBaoCaoDoanhSoThang()` | `baoCaoService.lapBaoCaoDoanhSoThang()` |
| `BaoCaoController.lapBaoCaoTonKhoThang()` | `baoCaoService.lapBaoCaoTonKhoThang()` |

## 2. Phần hiện thực đúng thiết kế

### FN-04 (AD-04 / SD-04 / State 2)

| Yêu cầu thiết kế | Hiện thực | Kiểm chứng |
| - | - | - |
| QĐ4: 0 < Số tiền thu ≤ Nợ ngay trước khi thu, nợ không âm | Kiểm tra 2 lớp: form (UI) và service trên số nợ đã khóa; CHECK trong CSDL là lớp thứ ba | TC-FN04-01..05 |
| Nợ = 0 → khóa nút lưu | `hasDebt` khóa ô nhập và nút lưu | E2E-04-03 |
| Khi lưu: kiểm tra quyền, khóa hồ sơ, đọc lại nợ mới nhất (Spec 3.4 bước 2) | `requireRole(['ThuNgan'])` → `HO_SO_XE WITH (UPDLOCK, HOLDLOCK)` | TC-FN04-06, E2E-04-05 |
| Lưu phiếu + nợ trước thu, giảm nợ, ghi nhật ký, kết quả yêu cầu – cùng thành công hoặc cùng hoàn tác | Một `sql.Transaction`; lỗi → ROLLBACK | TC-FN04-10 |
| Chỉ báo thành công sau COMMIT; in/tải lại chỉ đọc | Phản hồi sau `commit()`; `GET /phieu-thu-tien/:id` chỉ SELECT | E2E-04-07 |
| Bản chụp biển số, chủ xe, điện thoại, email trên BM4 | `BienSoApDung`, `ChuXeApDung`, `DienThoaiApDung`, `EmailApDung` | TC-FN04-11 |
| Ngày thu là ngày nghiệp vụ, không trước ngày chốt nợ | So với `NgayChotNo`; ngày lấy theo múi giờ `Asia/Ho_Chi_Minh` | TC-FN04-07 |
| Hai quầy cùng thu → xét lần lượt trên số dư mới | Khóa hồ sơ + trả `tienNoHienTai` để giao diện cập nhật | TC-FN04-06 |
| Chống gửi lặp: người dùng + thao tác + UUID, lưu mã băm và mã kết quả (Spec 8.2) | Bảng kỹ thuật `YEU_CAU_GHI_SO`; cùng nội dung → kết quả cũ, khác nội dung → từ chối | TC-FN04-08, 09 |
| Thứ tự khóa yêu cầu → hồ sơ xe; deadlock → hoàn tác, cho thử lại cùng khóa | Đúng thứ tự; lỗi 1205/timeout → `GIAO_DICH_XUNG_DOT`, giao diện giữ khóa | TC-FN04-10 |
| Nhật ký: người, thời điểm, thao tác, đối tượng, kết quả, giá trị trước/sau; từ chối ghi riêng (Spec 8.3) | `NHAT_KY_KIEM_TOAN`; thành công ghi trong giao dịch, từ chối/lỗi ghi sau ROLLBACK | TC-FN04-12, 13 |
| Quản lý chỉ xem FN-04 (Spec 1.2) | GET cho `ThuNgan, QuanLy`; POST chỉ `ThuNgan`; UI chế độ chỉ xem | E2E-04-08, 09 |
| Tiền BIGINT nguyên đồng | Kiểm tra `Number.isSafeInteger`, truyền `sql.BigInt` | TC-FN04-13 |

### FN-05 (AD-05 / SD-05)

| Yêu cầu thiết kế | Hiện thực | Kiểm chứng |
| - | - | - |
| Chỉ quản lý; kỳ không ở tương lai, kể cả với quản lý | `requireRole(['QuanLy'])`; `KY_BAO_CAO_TUONG_LAI` | TC-FN05-02, E2E-05-04, 06 |
| Kỳ = [01/tháng, 01/tháng sau) | `NgaySuaChua >= @TuNgay AND < @DenNgay` | TC-FN05-01 |
| Đọc ảnh chụp nhất quán dữ liệu đã ghi sổ, không NOLOCK (Spec 8.1) | Batch SNAPSHOT khi CSDL bật `ALLOW_SNAPSHOT_ISOLATION` | Xem mục 3 (C4) |
| BM5.1: lượt sửa = số phiếu, mỗi phiếu cộng tổng một lần, nhóm theo hiệu xe trên phiếu | `COUNT(*)`, `SUM(TongTien)` trên `PHIEU_SUA_CHUA` theo `MaHieuXeApDung` | TC-FN05-03 |
| Doanh số ≠ số tiền thu | Không đọc `PHIEU_THU_TIEN` | E2E-05-05 |
| Tổng = 0 → tỷ lệ 0,00% | `phanBoTyLe` trả 0 | TC-FN05-04 |
| BM5.2: tồn đầu = mở đầu + nhập − xuất từ mốc đến trước tháng; phát sinh = nhập − xuất; tồn cuối = đầu + phát sinh | Truy vấn `Nhap`/`Xuat` lọc từ `NgayChotTon`; xuất theo ngày sửa của phiếu cha; dòng chỉ công bị loại vì `MaVatTu IS NULL` | TC-FN05-06..08 |
| Không dùng tồn hiện tại thay tồn đầu, không tự điền 0 khi thiếu mốc | Không đọc `SoLuongTon`; thiếu mốc → `hasDuLieu = false`, số liệu `null` | TC-FN05-09 |
| BM5.1 là doanh số, BM5.2 là tồn kho (Spec 4.3, lỗi ô góc đề gốc) | Đặt tên nhất quán ở API và giao diện | – |
| Chỉ mục theo Spec 7.5 | `03_bang_ky_thuat.sql` tạo chỉ mục doanh số, chi tiết sửa, phiếu nhập, phiếu thu | – |

## 3. Phần thay đổi / bổ sung so với thiết kế

| # | Nội dung | Nguyên nhân | Ảnh hưởng |
| - | - | - | - |
| C1 | Thêm 2 bảng kỹ thuật `YEU_CAU_GHI_SO`, `NHAT_KY_KIEM_TOAN` (file riêng `03_bang_ky_thuat.sql`) | Spec 8.2–8.3 bắt buộc chống gửi lặp và nhật ký nhưng Spec 10.1 nêu "chưa có định nghĩa vật lý"; không được thêm vào 10 bảng nghiệp vụ | **Dữ liệu:** mọi máy phải chạy thêm script 03. **Module khác:** FN-01, FN-02 có thể dùng chung (khác `ThaoTac`); FN-06 có thể ghi nhật ký đổi quy định vào cùng bảng |
| C2 | "Người thu" (UML `NguoiThu`) lấy từ nhật ký ghi sổ thành công, không thêm cột | Từ điển `PHIEU_THU_TIEN` 11 cột không có trường này (Spec 10.1) | **Giao diện:** phiếu in có "Người thu". Phiếu mẫu nạp bằng script (không qua API) hiển thị "—" |
| C3 | Ô email trên BM4 cho sửa (điền sẵn email hồ sơ), các ô định danh khác chỉ đọc; email sửa chỉ lưu vào `EmailApDung`, **không** cập nhật hồ sơ | BM4 có ô email; Spec 3.4 cho phép trống nhưng phải đúng định dạng; FN-04 không có quyền sửa hồ sơ xe | **Nghiệp vụ:** bản chụp email có thể khác email hồ sơ |
| C4 | Báo cáo đọc trong một batch tự đặt `SNAPSHOT` rồi trả lại `READ COMMITTED`; nếu CSDL chưa bật snapshot thì đọc `READ COMMITTED` | `sql.Transaction` của mssql/tedious đặt mức cô lập cho cả phiên và không đặt lại khi trả kết nối về pool → làm hỏng truy vấn của module khác | **Module khác:** không ảnh hưởng. Muốn đúng Spec 8.1 cần chạy script 03 |
| C5 | Không cho chọn ngày thu ở tương lai | Spec chỉ nêu "ngày nghiệp vụ, không trước ngày chốt nợ"; thu tiền ngày tương lai làm sai đối soát | Thu ngân không lập phiếu đề ngày sau |
| C6 | Tìm xe ở FN-04 so khớp biển số bỏ qua `-`, `.`, khoảng trắng, hoa/thường | Quy tắc chuẩn hóa biển số của FN-01 chưa có tại thời điểm làm FN-04 | **Module khác:** khi FN-01 chốt quy tắc chuẩn hóa, nên dùng chung `server/src/utils/bienSo.js` |
| C7 | BM5.1 tháng không có phiếu chỉ hiện thông báo + dòng tổng 0, không liệt kê mọi hiệu xe với giá trị 0 | Spec 4.2: "tài liệu không quy định chi tiết" | **Giao diện** |
| C8 | BM5.1 sắp theo mã hiệu xe; nếu một mã hiệu có nhiều tên chụp trong kỳ (hiệu bị đổi tên) thì gộp một dòng, lấy tên trên phiếu mới nhất | Nhóm theo hiệu xe ghi trên phiếu; tránh tách một hiệu thành 2 dòng chỉ vì đổi tên | **Báo cáo:** số dòng = số mã hiệu có phiếu |
| C9 | BM5.2 liệt kê cả vật tư ngừng dùng (có nhãn "Ngừng dùng"); vật tư có mốc chốt giữa tháng lấy tồn mở đầu tại mốc làm tồn đầu (nhãn "Mốc chốt dd/mm") | Spec 5.3: ngừng dùng vẫn có thể còn hàng. Không có phát sinh hợp lệ trước mốc (FN-06 chặn nhập trước mốc) nên tồn tại mốc là tồn đầu đúng | **Báo cáo** |
| C10 | BM5.2 hiển thị thêm "nhập · xuất" dưới cột Phát sinh | Giúp đối chiếu; vẫn giữ đủ 5 cột của biểu mẫu | **Giao diện** |
| C11 | Tỷ lệ BM5.1 làm tròn theo phương pháp phần dư lớn nhất | Làm tròn từng dòng có thể cho tổng 99,99% hoặc 100,01% | **Báo cáo:** tổng tỷ lệ luôn 100,00% |

## 4. Ảnh hưởng tới module khác & cách nhóm xử lý (đề xuất)

| Vấn đề | Module/người liên quan | Đề xuất xử lý |
| - | - | - |
| Phải chạy `03_bang_ky_thuat.sql` | Cả nhóm | Đã thêm bước 4 vào README. Đưa vào checklist cài đặt CV-16 |
| Bảng `YEU_CAU_GHI_SO` và `NHAT_KY_KIEM_TOAN` dùng chung | FN-01 (Hưng), FN-02 (Khang), FN-06 (Bảo) | Dùng `nhatKy.repo.js`; giá trị `ThaoTac` đặt theo mẫu `LAP_PHIEU_THU`, `TIEP_NHAN_XE`, `LAP_PHIEU_SUA`, `CAP_NHAT_THAM_SO` |
| Quy tắc chuẩn hóa biển số | FN-01, FN-03 (Hưng) | Thống nhất một hàm dùng chung |
| Dữ liệu mẫu bugi: chứng từ cho tồn cuối T11 = 17, `SoLuongTon` = 15 | CSDL (Khang) | Đã xử lý trong `02_seed_data.sql`: thêm phiếu sửa tháng 10 xuất 2 bugi, tồn cuối T11 = 15. Chờ Khang xem lại |
| Thông báo dùng alert Bootstrap thay `ToastAlert` | UI chung (Hưng, CV-04) | Đổi sang `ToastAlert` khi component có |
| In phiếu/báo cáo còn in cả menu | `MainLayout` (Hưng) | Đã thêm `d-print-none` cho header và sidebar. Chờ Hưng xem lại |

## 5. Ma trận truy vết phần FN-04/FN-05 (đóng góp cho bảng tổng hợp của Gia Bảo)

| Yêu cầu | Thiết kế | Mã nguồn | Test |
| - | - | - | - |
| FN-04 · BM4, QĐ4 · FR-006, 007 · BR-005 | AD-04, SD-04, State 2, `PHIEU_THU_TIEN`, `HO_SO_XE` | `thuTien.*`, `ManHinhPhieuThuTien.jsx` | TC-FN04-01..07, 11, 13 · E2E-04-01..03, 07 |
| FR-012, 013 · NFR-004, 006 · BR-009 | Spec 8.1–8.3 | `thuTien.service.js` (`lapPhieuThu`), `YEU_CAU_GHI_SO`, `NHAT_KY_KIEM_TOAN` | TC-FN04-06, 08..10, 12, 14 · E2E-04-04..06 |
| FN-05 · BM5.1 · FR-008 · BR-006, 009 · NFR-002, 009 | AD-05, SD-05, `PHIEU_SUA_CHUA` | `baoCao.*` (`lapBaoCaoDoanhSoThang`), `BangDoanhSo.jsx` | TC-FN05-01..05 · E2E-05-01, 02, 05 |
| FN-05 · BM5.2 · FR-009 · BR-006, 009 · NFR-002, 009 | AD-05, SD-05, `VAT_TU_PHU_TUNG`, `PHIEU_NHAP_VAT_TU`, `CT_PHIEU_SUA_CHUA` | `baoCao.*` (`lapBaoCaoTonKhoThang`), `BangTonKho.jsx` | TC-FN05-06..10 · E2E-05-03, 07 |
| Phân quyền FN-04/FN-05 | Spec 1.2, 6.4 | `thuTien.routes.js`, `baoCao.routes.js`, `App.jsx` | E2E-04-08, 09 · E2E-05-06 |
