# Hướng dẫn sử dụng DAL dùng chung

Phạm vi: `server/src/dal`. DAL quản lý một Connection Pool dùng chung và cung cấp `withTransaction` cho các nghiệp vụ cần tính nguyên tử.

## 1. Truy vấn đọc bằng `getPool()`

Dùng `getPool()` cho truy vấn độc lập, chủ yếu là đọc dữ liệu. Không tạo Connection Pool mới trong controller/service và không đóng pool sau mỗi request.

```javascript
const { getPool, sql } = require('../dal/dbPool');

async function getVehicleById(maXe) {
    const pool = await getPool();
    const result = await pool.request()
        .input('maXe', sql.BigInt, maXe)
        .query(`
            SELECT MaXe, BienSo, TenChuXe, TienNo
            FROM dbo.HO_SO_XE
            WHERE MaXe = @maXe;
        `);

    return result.recordset[0] || null;
}
```

Luôn dùng `.input()` để truyền dữ liệu. Không ghép dữ liệu người dùng trực tiếp vào chuỗi SQL.

## 2. Kiểu dữ liệu dùng chung

```javascript
const sqlTypes = require('../dal/sqlTypes');

request.input('maXe', sqlTypes.BigInt, maXe);
request.input('tenChuXe', sqlTypes.NVarChar(100), tenChuXe);
request.input('bienSo', sqlTypes.VarChar(20), bienSo);
request.input('idempotencyKey', sqlTypes.UniqueIdentifier, idempotencyKey);
request.input('hashNoiDung', sqlTypes.Binary(32), hashBuffer);
```

Cột `BIGINT` của SQL Server có thể được driver trả về dưới dạng chuỗi. Chỉ chuyển sang JavaScript `Number` sau khi kiểm tra bằng `toSafeNumber()` từ `dbPool.js`. Nếu vượt `Number.MAX_SAFE_INTEGER`, giữ nguyên dạng chuỗi hoặc `BigInt`; không ép kiểu mất chính xác.

## 3. Giao dịch ghi bằng `withTransaction()`

Dùng cho nghiệp vụ có nhiều câu lệnh phải cùng thành công hoặc cùng hoàn tác, ví dụ FN-01, FN-02, FN-04 và FN-06.

```javascript
const { withTransaction } = require('../dal/transaction');
const { sql } = require('../dal/dbPool');

async function exampleUpdateDebt(maXe, amount) {
    return withTransaction(async ({ createRequest }) => {
        const request = createRequest();
        request.input('maXe', sql.BigInt, maXe);
        request.input('amount', sql.BigInt, amount);

        const result = await request.query(`
            UPDATE dbo.HO_SO_XE
            SET TienNo = TienNo + @amount
            OUTPUT INSERTED.MaXe, INSERTED.TienNo
            WHERE MaXe = @maXe;
        `);

        if (result.rowsAffected[0] !== 1) {
            throw new Error('Không tìm thấy hồ sơ xe.');
        }

        return result.recordset[0];
    });
}
```

`withTransaction()` tự COMMIT khi callback hoàn tất và ROLLBACK khi callback hoặc COMMIT gặp lỗi. Tất cả truy vấn thuộc giao dịch phải tạo bằng `createRequest()`. Không dùng `pool.request()` bên trong callback và không tự COMMIT/ROLLBACK trong repository.

Helper nhận diện SQL Server deadlock `1205`, rollback và ném lỗi có `code = 'DEADLOCK_RETRY'`, `status = 409`. Helper **không tự retry**; service/controller quyết định retry theo nghiệp vụ và phải giữ nguyên IdempotencyKey.

## 4. Quy tắc đồng thời và giao dịch

- Không mở transaction khi người dùng còn đang nhập dữ liệu trên giao diện.
- Dùng parameterized queries cho mọi giá trị đầu vào.
- Khi nghiệp vụ cần khóa dữ liệu, dùng locking hints phù hợp như `UPDLOCK, HOLDLOCK` trong câu SQL thuộc transaction.
- Giữ thứ tự khóa nhất quán theo thiết kế: yêu cầu idempotency → tham số → hồ sơ xe → vật tư theo `MaVatTu` tăng dần → tiền công theo `MaTienCong` tăng dần.
- FN-02 phải gom các dòng trùng `MaVatTu` trước khi kiểm tra tồn; phiếu, chi tiết, tồn kho, công nợ, audit và kết quả idempotency phải nằm trong cùng transaction.
- Không dùng `NOLOCK` cho báo cáo. Database đã được cấu hình `READ_COMMITTED_SNAPSHOT` và `ALLOW_SNAPSHOT_ISOLATION`; báo cáo nhiều câu truy vấn cần cùng một ảnh chụp có thể dùng transaction với isolation `sql.ISOLATION_LEVEL.SNAPSHOT`.
- Không ghi mật khẩu hoặc mã phiên vào audit log.

## 5. Tên vật lý trong database hiện tại

Khi viết repository, dùng tên trong database đã triển khai và `database_sum.md`, ví dụ:

- `TAI_KHOAN.MaTK`, `TAI_KHOAN.TrangThai`, vai trò `TiepNhan`, `KyThuat`, `ThuNgan`, `QuanLy`.
- `YEU_CAU_IDEMPOTENCY.MaTK`, `TenThaoTac`, `HashNoiDung`, `PhanHoiJson`.
- `NHAT_KY_KIEM_TOAN.MaTK`, `ThoiDiem`, `HanhDong`, `MaDoiTuong`, `ThongTinThem`.

Không sao chép nguyên các tên `MaTaiKhoan`, `ThaoTac`, `PayloadHash` từ ví dụ cũ của task nếu chúng không tồn tại trong database hiện tại. Không tự ý đổi schema để khớp code mẫu cũ.

## 6. Vận hành

- Mỗi thành viên dùng `.env` riêng; không commit `.env`.
- `getPool()` tự khởi tạo và tái sử dụng một pool trong tiến trình Node.js.
- Chỉ đóng pool khi ứng dụng tắt (graceful shutdown), không đóng sau mỗi request. Dùng `closePool()` từ `dbPool.js` trong handler `SIGINT`/`SIGTERM` nếu dự án có cấu hình shutdown riêng.
- Repository chỉ chứa truy vấn dữ liệu; controller không viết SQL trực tiếp.
