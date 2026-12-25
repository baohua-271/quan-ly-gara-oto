# Nhật ký AI · FN-04 Lập phiếu thu tiền & FN-05 Báo cáo tháng · Phạm Võ Khánh Hà

**Công cụ / mô hình:** Claude Code (CLI), mô hình Claude Opus 5.5 (P1–P4), Claude Opus 5.6 (P5–P13)
**Thời gian:** 24–25/12/2026
**Nhánh:** `feature/fn04-fn05-thu-tien-bao-cao`
**Đầu vào cung cấp cho AI:** repo nhánh `develop`, `Quan_Ly_Gara_Oto.md` (đặc tả tổng hợp), `bang_phan_cong_ke_hoach_gara_oto.docx`, `CODE_GUIDELINE.md`.

## 1. Prompt đã sử dụng (nguyên văn)

**P1.** Kèm hướng dẫn cài đặt của nhóm trưởng (đã dán vào chat):

> dựa vào mấy cái này làm phần việc của Khánh Hà đi, follow kĩ theo file quan-ly-gara-oto.md nha, clone về làm đi

**P2.** Cung cấp thông tin để commit/push:

> email 23520414@gm.uit.edu.vn, username là verstecktH0311, token `ghp_****************` *(đã che – không lưu token vào tài liệu)*

**P3.**

> đọc hết coi còn thiếu gì

**P4.**

> làm phần của Khánh Hà thôi

**P5.**

> cái code của tui có theo spec tài liệu ko, vd tên gọi này kia á

**P6.**

> làm cai của mình thôi, sửa đi rồi push lên

**P7.**

> chính xác theo spec hết chưa, đung phần của Hà rồi hza

**P8.**

> làm đúng phần yêu cầu Khánh Hà làm

**P9.** (25/12/2026)

> bạn coi coi làm đủ nhiệm vụ của Khánh Hà chưa, tui nhớ Khánh Hà có task tổng hợp mà

**P10.**

> bạn cài hay làm cái gì cho xong hết

**P11.**

> chạy đc ko

**P12.** *(lược từ ngữ không phù hợp ở đầu câu)*

> […] đây là 1 cái vm rồi đó

**P13.**

> làm tiêp phiên vừa rồi đi, hoàn thành để đi nộp

## 2. Mã nguồn AI đề xuất

| Commit | Nội dung AI sinh ra |
| - | - |
| `464b0d1` feat FN-04 | `database/03_bang_ky_thuat.sql`; `server/src/{routes,controllers,services,repositories}/thuTien.*`, `nhatKy.repo.js`, `utils/*`; `client/src/pages/ThuTien/*`, `api/thuTienApi.js`, `utils/formatters.js`; sửa `server.js`, `App.jsx`, `README.md` |
| `7c6da77` feat FN-05 | `server/src/*/baoCao.*`; `client/src/pages/BaoCao/*`, `api/baoCaoApi.js` |
| `34990db` fix | Sửa lỗi do chính AI phát hiện khi tự rà soát (P3), xem mục 3 |
| `31f4da2` refactor (P6) | Đổi tên hàm và biến boolean FN-04/FN-05, đồng bộ test và tài liệu |
| commit refactor tách component (P8) | Tách `ManHinhPhieuThuTien`, `ManHinhBaoCaoThang`, `BangDoanhSo`, `PhieuThuDaLuu` thành component/hook nhỏ trong `pages/ThuTien`, `pages/BaoCao` |
| commit fix, docs (P13) | Nới ô "Số tiền thu" trong `CacTruongPhieuThu.jsx`; điền kết quả E2E, thêm ảnh minh chứng, cập nhật bảng đánh giá AI |
| commit docs/test | `server/tests/*`, `docs/api`, `docs/kiem-thu`, `docs/design-to-code`, `docs/nhat-ky-ai` |

## 3. Phần giữ lại / chỉnh sửa / loại bỏ

| Nội dung | Quyết định | Lý do | Người quyết định |
| - | - | - | - |
| Luồng ghi sổ FN-04 (khóa yêu cầu → khóa hồ sơ → QĐ4 → ghi → COMMIT) | Giữ | Đúng SD-04, Spec 3.4, 8.2 | *(Khánh Hà xác nhận)* |
| Đọc báo cáo bằng `sql.Transaction` mức SNAPSHOT | **Sửa** (commit `34990db`) | Khi rà soát (P3), AI đọc mã nguồn tedious và thấy mức cô lập SNAPSHOT bị giữ lại trên kết nối trong pool → có thể làm lỗi truy vấn của FN khác. Đổi sang một batch tự đặt và trả lại mức cô lập | AI phát hiện, *(Khánh Hà xác nhận)* |
| Phiếu thu không có người thu | **Bổ sung** | Spec 10.1 nêu thiếu `NguoiThu`; lấy từ nhật ký, không thêm cột | *(Khánh Hà xác nhận)* |
| Yêu cầu bị chặn ở controller không ghi nhật ký | **Bổ sung** | Spec 8.3: sự kiện bị từ chối phải được ghi | *(Khánh Hà xác nhận)* |
| UI: lưu thành công nhưng tải lại lỗi → hiện "lưu thất bại" | **Sửa** | Thông báo sai gây thu lại | *(Khánh Hà xác nhận)* |
| Định dạng mã theo Prettier của CODE_GUIDELINE | Sửa tự động | Guideline mục 3.1 | – |
| Tên `truCongNo`, `laGuiLap`, `coDuLieu`, `mocChotTrongKy`, `laKyTuongLai`, `boc` | **Sửa** (commit `31f4da2`) thành `capNhatCongNo`, `isGuiLap`, `hasDuLieu`, `isMocChotTrongKy`, `isKyTuongLai`, `bocTruyVanAnhChup` | Khớp Spec 6.2 và quy ước tên của CODE_GUIDELINE mục 1. JSON API đổi tên 3 trường | *(Khánh Hà xác nhận)* |
| Component màn hình dài hơn 50 dòng | **Sửa** | CODE_GUIDELINE mục 3.2; chỉ tách cấu trúc, không đổi nghiệp vụ | *(Khánh Hà xác nhận)* |
| Ô "Số tiền thu" quá hẹp, `300.000` hiện thành `300.00` | **Sửa** (P13) | Dễ đọc nhầm số tiền; AI phát hiện qua ảnh chụp E2E | *(Khánh Hà xác nhận)* |
| Ghi chú NFR theo từng dòng trong ma trận truy vết | **Sửa** | AI tự đoán nghĩa NFR-002/009, đặc tả không nêu → bỏ gán riêng | AI |
| *(phần Khánh Hà tự sửa sau khi chạy thử – điền nếu có)* | | | |

## 4. Kết quả kiểm tra và kiểm thử

| Lần | Lệnh / cách kiểm tra | Kết quả |
| - | - | - |
| AI | `cd server && npm test` (24 test, giả lập repository) | 24/24 đạt |
| AI | Chạy Express thật với repository giả, gọi API bằng curl: phân quyền 4 vai trò, mã lỗi, BM5.1 | Đúng như API Contract |
| AI | `npx eslint` các file FN-04/FN-05; `npx vite build` | Không lỗi |
| AI (P8) | Chạy bản build trên Chromium với API giả lập: tìm xe, chặn vượt nợ, mất mạng rồi lưu lại, lưu, xem lại phiếu, chế độ chỉ xem, BM5.1, BM5.2 | 17/17 đạt |
| AI (P10–P13) | Chạy 20 ca E2E trên SQL Server 2022 thật, Express và React thật, Chromium tự động; gồm ghi đồng thời, ROLLBACK, gửi lặp, đọc snapshot | Lần 1: 19/20, hỏng do kịch bản test. Lần 2, sau khi sửa kịch bản: 20/20 đạt. Xem ảnh chụp phát hiện ô "Số tiền thu" bị cắt chữ, sửa rồi chạy lần 3: 20/20 đạt |
| Khánh Hà | Tự chạy lại E2E trên SQL Server theo `docs/kiem-thu/TC_FN04_FN05.md` mục 2 | *(điền kết quả)* |

**Việc Khánh Hà cần tự kiểm tra trước khi nộp** (nguyên tắc: không nộp báo cáo AI cho phần code mình chưa trực tiếp kiểm tra):

- [ ] Đọc hiểu `thuTien.service.js` (`lapPhieuThu`) và `baoCao.repo.js`, giải thích được từng bước khi được hỏi.
- [ ] Chạy `01_init_schema.sql`, `03_bang_ky_thuat.sql`, `npm test` trên máy mình.
- [ ] Chạy các ca E2E-04-01..09, E2E-05-01..07 để đối chiếu với kết quả AI đã chạy.
- [ ] Thu hồi token GitHub đã dán vào chat.

## 5. Nhận xét, đánh giá và phê duyệt của nhóm

Khánh Hà báo lại kết quả duyệt.

| Người review | Nhận xét | Quyết định | Ngày |
| - | - | - | - |
| Hứa Gia Bảo | | Duyệt | 25/12/2026 |
