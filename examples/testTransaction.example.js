'use strict';

const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { getPool, sql, closePool } = require('../server/src/dal/dbPool');
const { withTransaction } = require('../server/src/dal/transaction');

async function testTransaction() {
    // Random global-temp-table name avoids colliding with another test run.
    // The identifier is generated locally, never derived from user input.
    const tableName = `##dal_probe_${randomUUID().replace(/-/g, '')}`;
    const quotedTableName = `[${tableName}]`;
    let tableCreated = false;

    try {
        const pool = await getPool();
        await pool.request().query(`
            CREATE TABLE ${quotedTableName} (
                Id INT NOT NULL PRIMARY KEY
            );
        `);
        tableCreated = true;

        // Test COMMIT.
        await withTransaction(async ({ createRequest }) => {
            const request = createRequest();
            request.input('id', sql.Int, 1);
            await request.query(`
                INSERT INTO ${quotedTableName} (Id)
                VALUES (@id);
            `);
        });

        let result = await pool.request().query(`
            SELECT COUNT(1) AS TotalRows
            FROM ${quotedTableName};
        `);
        assert.equal(result.recordset[0].TotalRows, 1, 'COMMIT should persist one row.');

        // Test ROLLBACK. The deliberate error must escape the callback.
        await assert.rejects(
            withTransaction(async ({ createRequest }) => {
                const request = createRequest();
                request.input('id', sql.Int, 2);
                await request.query(`
                    INSERT INTO ${quotedTableName} (Id)
                    VALUES (@id);
                `);
                throw new Error('EXPECTED_ROLLBACK_TEST');
            }),
            /EXPECTED_ROLLBACK_TEST/
        );

        result = await pool.request().query(`
            SELECT COUNT(1) AS TotalRows
            FROM ${quotedTableName};
        `);
        assert.equal(result.recordset[0].TotalRows, 1, 'ROLLBACK should remove the second row.');

        console.log('[TEST] COMMIT passed.');
        console.log('[TEST] ROLLBACK passed.');
    } catch (error) {
        console.error('[TEST] Transaction smoke test failed:', error);
        process.exitCode = 1;
    } finally {
        if (tableCreated) {
            try {
                const pool = await getPool();
                await pool.request().query(`DROP TABLE ${quotedTableName};`);
            } catch (cleanupError) {
                console.error('[TEST] Could not remove temporary test table:', cleanupError);
                process.exitCode = 1;
            }
        }

        await closePool();
    }
}

testTransaction();
