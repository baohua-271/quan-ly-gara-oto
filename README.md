# 🚗 Hệ thống Quản lý Gara Ô tô (Car Garage Management System)

Ứng dụng Web hỗ trợ số hóa quy trình vận hành tại gara ô tô: từ tiếp nhận bảo trì xe, lập phiếu sửa chữa, quản lý tồn kho vật tư, tra cứu công nợ, thu tiền đến xuất báo cáo doanh thu định kỳ và tùy chỉnh quy định gara.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

* **Frontend:** ReactJS (Vite), Bootstrap 5, Axios, React Router DOM
* **Backend:** Node.js, Express.js (Kiến trúc 3-Layer), JSON Web Token (JWT), `bcryptjs`
* **Cơ sở dữ liệu:** Microsoft SQL Server 2022
* **Công cụ & Quản lý:** VS Code, SSMS, Postman, Git / GitHub

---

## 📂 Cấu trúc dự án

```text
quan-ly-gara-oto/
├── database/          # Kịch bản khởi tạo bảng (01_init_schema.sql) và dữ liệu mẫu (02_seed_data.sql)
├── server/            # Mã nguồn Backend (Node.js + Express theo mô hình 3-Layer)
├── client/            # Mã nguồn Frontend (ReactJS + Vite + Bootstrap 5)
├── docs/              # Tài liệu API Contract, Postman Collection
├── CODE_GUIDELINE.md  # Quy ước đặt tên, định dạng code và quy trình Git của nhóm
└── README.md          # Tài liệu hướng dẫn cài đặt & chạy dự án
```

---

## 🚀 Hướng dẫn cài đặt và chạy dự án (Local Setup)

### Bước 1: Tải mã nguồn về máy
```bash
git clone [<LINK_REPO_GITHUB_CUA_NHOM>](https://github.com/baohua-271/quan-ly-gara-oto.git)
cd quan-ly-gara-oto
```

### Bước 2: Khởi tạo Cơ sở dữ liệu (SQL Server 2022)
1. Mở **SQL Server Management Studio (SSMS)** và kết nối tới SQL Server 2022 trên máy.
2. Mở file `database/01_init_schema.sql` và nhấn **Execute (F5)** để tạo cơ sở dữ liệu `QuanLyGaraOto` cùng 10 bảng nghiệp vụ.
3. Mở file `database/02_seed_data.sql` và nhấn **Execute (F5)** để nạp dữ liệu mẫu (tài khoản, hiệu xe, vật tư, tiền công).
4. Mở file `database/03_bang_ky_thuat.sql` và nhấn **Execute (F5)** để tạo bảng kỹ thuật chống gửi lặp (`YEU_CAU_GHI_SO`), nhật ký kiểm toán (`NHAT_KY_KIEM_TOAN`), chỉ mục báo cáo và bật snapshot cho FN-05. Bắt buộc để FN-04 lưu được phiếu thu.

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
DB_USER=sa
DB_PASSWORD=MatKhauSqlServerCuaBan
DB_SERVER=localhost
DB_DATABASE=QuanLyGaraOto
JWT_SECRET=gara_oto_secret_key_2026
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

# Tạo file cấu hình môi trường
cp .env.example .env
```
Đảm bảo file `client/.env` trỏ đúng về địa chỉ Backend:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```
Khởi chạy Frontend:
```bash
npm run dev
```
*(Truy cập ứng dụng trên trình duyệt tại địa chỉ: `http://localhost:5173`)*

---

## 🔑 Tài khoản đăng nhập mẫu

| Vai trò | Tên đăng nhập | Mật khẩu mẫu | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản lý** | `admin` | `123456` | Toàn quyền (bao gồm Báo cáo tháng & Thay đổi quy định) |
| **Nhân viên** | `nhanvien1` | `123456` | Tiếp nhận xe, Lập phiếu sửa chữa, Tra cứu xe, Lập phiếu thu tiền |

---

## 👥 Phân công & Quy tắc làm việc nhóm

* Vui lòng đọc kỹ file [`CODE_GUIDELINE.md`](./CODE_GUIDELINE.md) trước khi bắt đầu viết code.
* Tuyệt đối **không push trực tiếp lên nhánh `main` hoặc `develop`**. Mọi tính năng mới phải tạo nhánh `feature/<ten-chuc-nang>` từ `develop` và tạo Pull Request để review trước khi gộp code.
