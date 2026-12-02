// Applies server/schema.sql. Uses the direct (unpooled) connection, as Neon
// recommends for schema changes.
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { getConnectionString } = require('./db');

async function main() {
    const client = new Client({ connectionString: getConnectionString('DATABASE_URL_UNPOOLED') });
    await client.connect();
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        await client.query(sql);
        console.log('Schema applied.');
    } finally {
        await client.end();
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
