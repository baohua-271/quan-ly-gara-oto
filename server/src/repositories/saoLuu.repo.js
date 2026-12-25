const { sql, poolPromise } = require('../config/db');

const THOI_GIAN_CHO_MS = 30 * 60 * 1000;

const saoLuuRepo = {
  /** Thời điểm bản sao lưu đầy đủ gần nhất, lấy từ lịch sử của SQL Server. */
  async layLanSaoLuuCuoi() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT DATEDIFF(MINUTE, MAX(backup_finish_date), GETDATE()) AS SoPhut
      FROM msdb.dbo.backupset WHERE database_name = DB_NAME() AND type = 'D'
    `);
    const { SoPhut } = result.recordset[0];
    return SoPhut === null ? null : new Date(Date.now() - SoPhut * 60 * 1000);
  },

  /** Sao lưu đầy đủ kèm CHECKSUM để phát hiện trang dữ liệu hỏng. */
  async saoLuu(duongDan) {
    const request = (await poolPromise).request();
    request.timeout = THOI_GIAN_CHO_MS;
    await request.input('DuongDan', sql.NVarChar(400), duongDan).query(`
      DECLARE @Csdl SYSNAME = DB_NAME();
      BACKUP DATABASE @Csdl TO DISK = @DuongDan WITH INIT, CHECKSUM;
    `);
  },
};

module.exports = saoLuuRepo;
