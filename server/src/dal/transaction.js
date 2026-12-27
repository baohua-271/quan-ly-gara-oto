'use strict';

const { sql, getPool } = require('./dbPool');

function hasSqlErrorNumber(error, targetNumber) {
    const pending = [error];
    const visited = new Set();

    while (pending.length > 0) {
        const current = pending.pop();
        if (!current || (typeof current !== 'object' && typeof current !== 'function')) {
            continue;
        }
        if (visited.has(current)) continue;
        visited.add(current);

        if (Number(current.number) === targetNumber) return true;
        if (Number(current.info?.number) === targetNumber) return true;
        if (Number(current.originalError?.info?.number) === targetNumber) return true;

        if (current.originalError) pending.push(current.originalError);
        if (current.cause) pending.push(current.cause);
        if (Array.isArray(current.precedingErrors)) {
            pending.push(...current.precedingErrors);
        }
    }

    return false;
}

/**
 * Run a callback in one SQL Server transaction.
 * - COMMITs when the callback resolves.
 * - ROLLBACKs when the callback or COMMIT fails.
 * - Converts SQL Server deadlock error 1205 to DEADLOCK_RETRY.
 *
 * Every query inside `work` must use `createRequest()` so it belongs to this
 * transaction. This helper does not retry automatically.
 *
 * @param {(context: { transaction: import('mssql').Transaction,
 *   createRequest: () => import('mssql').Request, sql: typeof sql }) => Promise<any>} work
 * @param {number} isolationLevel
 * @returns {Promise<any>}
 */
async function withTransaction(
    work,
    isolationLevel = sql.ISOLATION_LEVEL.READ_COMMITTED
) {
    if (typeof work !== 'function') {
        throw new TypeError('withTransaction(work) yêu cầu work là một function.');
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    let begun = false;

    try {
        await transaction.begin(isolationLevel);
        begun = true;

        const createRequest = () => new sql.Request(transaction);
        const result = await work({ transaction, createRequest, sql });

        await transaction.commit();
        begun = false;
        return result;
    } catch (error) {
        if (begun) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                // Keep the original error as the primary failure.
                console.error('[DAL] ROLLBACK failed:', rollbackError);
            }
        }

        if (hasSqlErrorNumber(error, 1205)) {
            const deadlockError = new Error(
                'Giao dịch gặp deadlock. Hãy thử lại bằng cùng IdempotencyKey.'
            );
            deadlockError.code = 'DEADLOCK_RETRY';
            deadlockError.status = 409;
            deadlockError.cause = error;
            throw deadlockError;
        }

        throw error;
    }
}

module.exports = { withTransaction };
