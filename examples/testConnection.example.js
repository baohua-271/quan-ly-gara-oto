'use strict';

const { getPool, closePool } = require('../server/src/dal/dbPool');

async function testConnection() {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT
                @@SERVERNAME AS ServerName,
                DB_NAME() AS DatabaseName,
                SYSDATETIME() AS ServerTime;
        `);

        const row = result.recordset[0];
        console.table([row]);

        if (row.DatabaseName !== 'QuanLyGaraOto') {
            throw new Error(
                `Đang kết nối nhầm database: ${row.DatabaseName}`
            );
        }

        console.log('[TEST] Kết nối đúng database QuanLyGaraOto.');
    } catch (error) {
        console.error('[TEST] Kết nối database thất bại:', error);
        process.exitCode = 1;
    } finally {
        await closePool();
    }
}

testConnection();
