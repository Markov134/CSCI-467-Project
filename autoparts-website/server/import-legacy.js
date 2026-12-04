/* AI USAGE DISCLAIMER
 * Citation: AI-Generated Code
 * Tool: Claude
 * Date: 12/4/2026
 * Prompt: Can you help me add this legacy data into the database?
 * Code Usage: The legacy API server was down, so we needed another way to get the legacy
 * customers and parts. This script reads the legacy database SQL file and copies its
 * customers and parts into our Neon database, so we have our own copy of the legacy data.
 */

// Copies the legacy customers and parts from server/legacy-data.sql (the
// instructor's MariaDB/MySQL export) into the legacy_customer and legacy_part
// tables. Run `npm run db:init` first so the tables exist.
//
// Safe to run more than once: rows are matched by id / number and updated,
// never duplicated.
// Run with: npm run db:import-legacy
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { getConnectionString } = require('./db');

const SQL_FILE = path.join(__dirname, 'legacy-data.sql');

// Returns the rows of `INSERT INTO `table` VALUES (...), (...);` as arrays of
// values. Handles MySQL quoting: 'text', \' and other backslash escapes, ''
// and NULL.
function readInsertRows(sql, table) {
    const start = sql.indexOf(`INSERT INTO \`${table}\` VALUES`);
    if (start === -1) throw new Error(`No INSERT for table ${table} in ${SQL_FILE}`);

    const rows = [];
    let row = null;
    let i = sql.indexOf('VALUES', start) + 'VALUES'.length;

    while (i < sql.length) {
        const ch = sql[i];
        if (row === null) {
            if (ch === '(') row = [];
            else if (ch === ';') return rows;
            i++;
        } else if (ch === "'") {
            let text = '';
            i++;
            while (i < sql.length) {
                if (sql[i] === '\\') {
                    const next = sql[i + 1];
                    text += { n: '\n', r: '\r', t: '\t', 0: '\0' }[next] ?? next;
                    i += 2;
                } else if (sql[i] === "'" && sql[i + 1] === "'") {
                    text += "'";
                    i += 2;
                } else if (sql[i] === "'") {
                    i++;
                    break;
                } else {
                    text += sql[i++];
                }
            }
            row.push(text);
        } else if (ch === ',' || /\s/.test(ch)) {
            i++;
        } else if (ch === ')') {
            rows.push(row);
            row = null;
            i++;
        } else {
            // Unquoted value: a number or NULL.
            const match = /^[^,)\s]+/.exec(sql.slice(i));
            const word = match[0];
            row.push(word.toUpperCase() === 'NULL' ? null : Number(word));
            i += word.length;
        }
    }
    throw new Error(`INSERT for table ${table} is not terminated with ;`);
}

async function main() {
    const sql = fs.readFileSync(SQL_FILE, 'utf8');
    const customers = readInsertRows(sql, 'customers');
    const parts = readInsertRows(sql, 'parts');
    console.log(`Read ${customers.length} customers and ${parts.length} parts from legacy-data.sql`);

    const client = new Client({ connectionString: getConnectionString('DATABASE_URL_UNPOOLED') });
    await client.connect();
    try {
        await client.query('BEGIN');

        for (const [id, name, city, street, contact] of customers) {
            await client.query(
                `INSERT INTO legacy_customer (id, name, city, street, contact)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, city = EXCLUDED.city,
                     street = EXCLUDED.street, contact = EXCLUDED.contact`,
                [id, name, city, street, contact]
            );
        }

        for (const [number, description, price, weight, pictureUrl] of parts) {
            await client.query(
                `INSERT INTO legacy_part (number, description, price, weight, picture_url)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (number) DO UPDATE SET description = EXCLUDED.description,
                     price = EXCLUDED.price, weight = EXCLUDED.weight, picture_url = EXCLUDED.picture_url`,
                [number, description, price, weight, pictureUrl]
            );
        }

        await client.query('COMMIT');

        const { rows: [counts] } = await client.query(
            `SELECT (SELECT count(*)::int FROM legacy_customer) AS customers,
                    (SELECT count(*)::int FROM legacy_part) AS parts`
        );
        console.log(`Database now has ${counts.customers} legacy customers and ${counts.parts} legacy parts.`);
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        await client.end();
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
