# Hệ thống Quản lý Gara Ô tô (Car Garage Management System)

Ứng dụng Web hỗ trợ số hóa quy trình vận hành tại gara ô tô: từ tiếp nhận bảo trì xe, lập phiếu sửa chữa, quản lý tồn kho vật tư, tra cứu công nợ, thu tiền đến xuất báo cáo doanh thu định kỳ và tùy chỉnh quy định gara.

---

## Công nghệ sử dụng (Tech Stack)

* **Frontend:** ReactJS (Vite), Bootstrap 5, Axios, React Router DOM
* **Backend:** Node.js, Express.js (Kiến trúc 3-Layer), JSON Web Token (JWT), `bcryptjs`
* **Cơ sở dữ liệu:** Microsoft SQL Server 2022
* **Công cụ & Quản lý:** VS Code, SSMS, Postman, Git / GitHub

---

## Cấu trúc dự án

```text
quan-ly-gara-oto/
├── database/          # Script tạo bảng (01), dữ liệu mẫu (02), bảng kỹ thuật (03), tài khoản CSDL (04), phục hồi (05), ràng buộc bổ sung (06), đối soát (07)
├── server/            # Mã nguồn Backend (Node.js + Express theo mô hình 3-Layer)
├── client/            # Mã nguồn Frontend (ReactJS + Vite + Bootstrap 5)
├── docs/              # API, hướng dẫn sử dụng, kiểm thử, design-to-code
├── CODE_GUIDELINE.md  # Quy ước đặt tên, định dạng code và quy trình Git của nhóm
└── README.md          # Tài liệu hướng dẫn cài đặt & chạy dự án
```

---

## Hướng dẫn cài đặt và chạy dự án (Local Setup)

### Bước 1: Tải mã nguồn về máy
```bash
git clone https://github.com/baohua-271/quan-ly-gara-oto.git
cd quan-ly-gara-oto
```

### Bước 2: Khởi tạo Cơ sở dữ liệu (SQL Server 2022)
1. Mở **SQL Server Management Studio (SSMS)** và kết nối tới SQL Server 2022 trên máy.
2. Mở file `database/01_init_schema.sql` và nhấn **Execute (F5)** để tạo cơ sở dữ liệu `QuanLyGaraOto`, 10 bảng nghiệp vụ, bảng tài khoản và dữ liệu ví dụ. **Lưu ý:** script này xóa cơ sở dữ liệu `QuanLyGaraOto` cũ nếu có.
3. Mở file `database/02_seed_data.sql` và nhấn **Execute (F5)** để nâng danh mục lên 10 hiệu xe, 200 vật tư, 100 loại tiền công và bổ sung chứng từ mẫu tháng 10.
4. Mở file `database/03_bang_ky_thuat.sql` và nhấn **Execute (F5)** để tạo bảng kỹ thuật chống gửi lặp (`YEU_CAU_GHI_SO`), nhật ký kiểm toán (`NHAT_KY_KIEM_TOAN`), xác nhận hoàn tất lượt sửa (`HOAN_TAT_SUA_CHUA`), chỉ mục báo cáo và bật snapshot cho FN-05. Bắt buộc để FN-01, FN-02, FN-04, FN-06 ghi sổ được.
5. Mở file `database/04_tai_khoan_ung_dung.sql` và nhấn **Execute (F5)** để tạo tài khoản `gara_app` mà ứng dụng dùng để kết nối. Tài khoản này không xóa được dữ liệu và không sửa được nhật ký. SQL Server phải bật chế độ **SQL Server and Windows Authentication**.
6. Mở file `database/06_bo_sung_rang_buoc.sql` và nhấn **Execute (F5)** để thêm chỉ mục cho FN-02 và ràng buộc chặn chuỗi rỗng.

File `07_doi_soat.sql` chỉ đọc, dùng để kiểm tra nợ, tồn kho và tổng phiếu có khớp chứng từ không. Không trả về dòng nào nghĩa là khớp.

File `05_phuc_hoi.sql` chỉ dùng khi cần phục hồi, không chạy lúc cài đặt.

Máy đã cài bản cũ chỉ cần chạy lại script 03, 04 rồi 06, dữ liệu đang có được giữ nguyên.

### Bước 3: Cài đặt và chạy Backend (`server/`)
```bash
cd server
npm install

# Tạo file cấu hình môi trường từ file mẫu
cp .env.example .env
```
Mở file `server/.env` và điền thông tin kết nối SQL Server trên máy của bạn:
```env
PORT=5000
DB_USER=gara_app
DB_PASSWORD=GaraApp@2026     # đúng mật khẩu trong script 04
DB_SERVER=localhost          # hoặc localhost\SQLEXPRESS
DB_NAME=QuanLyGaraOto
JWT_SECRET=ThayBangChuoiNgauNhienDaiItNhat32KyTu
SAO_LUU_THU_MUC=             # thư mục sao lưu tự động, để trống thì không sao lưu
HTTPS_KEY=                   # để trống khi chạy trên một máy
HTTPS_CERT=
```
Khởi chạy Backend:
```bash
npm run dev
```
*(Server sẽ chạy tại địa chỉ: `http://localhost:5000`)*

### Bước 4: Cài đặt và chạy Frontend (`client/`)
Mở một cửa sổ Terminal mới:
```bash
cd client
npm install
npm run dev
```
*(Truy cập ứng dụng bằng Chrome, Edge hoặc Firefox tại địa chỉ: `http://localhost:5173`. Vite tự chuyển `/api` về cổng 5000.)*

---

## Triển khai cho nhiều máy trạm

1. **HTTPS:** xin chứng chỉ cho tên máy chủ, ghi đường dẫn vào `HTTPS_KEY` và `HTTPS_CERT`. Khi chưa có chứng chỉ, máy chủ chỉ nhận kết nối từ chính máy đó.
2. **Giao diện:** chạy `npm run build` trong `client/`, rồi `npm start` trong `server/`. Máy trạm mở `https://<ten-may-chu>:5000`.
3. **Sao lưu:** đặt `SAO_LUU_THU_MUC` là ổ mạng ngoài máy chủ CSDL mà dịch vụ SQL Server ghi được. Máy chủ ứng dụng kiểm tra mỗi giờ và tự sao lưu khi bản gần nhất đã đủ 23 giờ.
4. **Phục hồi:** quản lý chạy `database/05_phuc_hoi.sql`. Mặc định script phục hồi ra CSDL riêng để kiểm tra trước.
5. **Mật khẩu:** đổi mật khẩu trong script 04, `JWT_SECRET` và mật khẩu các tài khoản mẫu (menu Tài khoản).

---

## Tài khoản đăng nhập mẫu

| Vai trò | Tên đăng nhập | Mật khẩu mẫu | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản lý** | `admin` | `123456` | FN-05 Báo cáo tháng, FN-06 Danh mục và quy định, tài khoản, nhật ký kiểm toán; chỉ xem FN-01 đến FN-04 |
| **Nhân viên tiếp nhận** | `tiepnhan1` | `123456` | FN-01 Tiếp nhận xe, FN-03 Tra cứu |
| **Nhân viên kỹ thuật** | `kythuat1` | `123456` | FN-02 Lập phiếu sửa chữa, FN-03 Tra cứu |
| **Thu ngân** | `thungan1` | `123456` | FN-04 Lập phiếu thu tiền, FN-03 Tra cứu |

---

## Kiểm thử

```bash
cd server && npm test        # kiểm thử tự động, không cần SQL Server
cd client && npm run lint    # kiểm tra quy tắc ESLint
```

Kịch bản và kết quả kiểm thử trên SQL Server: [`docs/kiem-thu`](./docs/kiem-thu). Hướng dẫn sử dụng: [`docs/huong-dan-su-dung`](./docs/huong-dan-su-dung).

---

## Phân công & Quy tắc làm việc nhóm

* Vui lòng đọc kỹ file [`CODE_GUIDELINE.md`](./CODE_GUIDELINE.md) trước khi bắt đầu viết code.
* Tuyệt đối **không push trực tiếp lên nhánh `main` hoặc `develop`**. Mọi tính năng mới phải tạo nhánh `feature/<ten-chuc-nang>` từ `develop` và tạo Pull Request để review trước khi gộp code.
