'use strict';

const path = require('node:path');
const dotenv = require('dotenv');
const sql = require('mssql');

// Load server/.env regardless of the terminal's current working directory.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function readBooleanEnv(name, fallback) {
    const value = process.env[name];
    if (value === undefined || value.trim() === '') return fallback;
    return value.trim().toLowerCase() === 'true';
}

function readPort() {
    const rawPort = process.env.DB_PORT;
    if (rawPort === undefined || rawPort.trim() === '') return 1433;

    const port = Number(rawPort);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('DB_PORT phải là số nguyên từ 1 đến 65535.');
    }
    return port;
}

const dbServer = process.env.DB_SERVER || 'localhost';
const dbName = process.env.DB_NAME || 'QuanLyGaraOto';
const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;

if (!dbUser || dbPassword === undefined || dbPassword === '') {
    throw new Error(
        'Thiếu DB_USER hoặc DB_PASSWORD trong server/.env. DAL hiện cấu hình SQL Authentication.'
    );
}

const dbConfig = {
    user: dbUser,
    password: dbPassword,
    server: dbServer,
    port: readPort(),
    database: dbName,
    options: {
        encrypt: readBooleanEnv('DB_ENCRYPT', false),
        trustServerCertificate: readBooleanEnv(
            'DB_TRUST_SERVER_CERTIFICATE',
            true
        )
    },
    pool: {
        max: 10,
        min: 2,
        idleTimeoutMillis: 30000
    },
    connectionTimeout: 15000,
    requestTimeout: 30000
};

// One shared ConnectionPool for the whole Node.js process.
let poolPromise = null;

async function getPool() {
    if (!poolPromise) {
        const pool = new sql.ConnectionPool(dbConfig);

        pool.on('error', (error) => {
            console.error('[DAL] Connection Pool error:', error);
        });

        poolPromise = pool.connect()
            .then((connectedPool) => {
                console.log(
                    `[DAL] Connected to SQL Server database "${dbName}".`
                );
                return connectedPool;
            })
            .catch(async (error) => {
                // Allow a later request to retry creating the pool.
                poolPromise = null;
                console.error('[DAL] SQL Server connection failed:', error);

                try {
                    await pool.close();
                } catch {
                    // Ignore cleanup errors; preserve the original connection error.
                }

                throw error;
            });
    }

    return poolPromise;
}

/** Close the shared pool during application shutdown. Do not call per request. */
async function closePool() {
    const currentPoolPromise = poolPromise;
    poolPromise = null;

    if (!currentPoolPromise) return;

    try {
        const pool = await currentPoolPromise;
        await pool.close();
        console.log('[DAL] SQL Server connection pool closed.');
    } catch (error) {
        // The original connect error is already logged by getPool().
        console.error('[DAL] Error while closing SQL Server pool:', error);
    }
}

/**
 * Convert a SQL Server BIGINT result to a JavaScript Number only when exact.
 * BIGINT values outside Number's safe integer range must remain strings/BigInt.
 */
function toSafeNumber(value, fieldName = 'value') {
    if (value === null || value === undefined) return null;

    if (typeof value === 'number') {
        if (!Number.isSafeInteger(value)) {
            throw new RangeError(
                `Trường ${fieldName} không phải số nguyên an toàn của JavaScript.`
            );
        }
        return value;
    }

    let integerValue;
    try {
        if (typeof value === 'bigint') {
            integerValue = value;
        } else if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
            integerValue = BigInt(value.trim());
        } else {
            throw new TypeError('Expected an integer value.');
        }
    } catch {
        throw new TypeError(
            `Trường ${fieldName} không phải giá trị BIGINT hợp lệ.`
        );
    }

    const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
    const minSafe = BigInt(Number.MIN_SAFE_INTEGER);

    if (integerValue > maxSafe || integerValue < minSafe) {
        throw new RangeError(
            `Trường ${fieldName} vượt giới hạn Number an toàn; giữ nguyên dạng chuỗi hoặc BigInt.`
        );
    }

    return Number(integerValue);
}

module.exports = {
    sql,
    getPool,
    closePool,
    toSafeNumber
};
