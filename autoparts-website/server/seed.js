// Fills the database with starting data. Safe to run more than once:
//   - adds an inventory row for every legacy part that doesn't have one yet
//     (existing quantities are never changed)
//   - adds default shipping brackets only if there are none
// Run with: npm run db:seed
const { Client } = require('pg');
const { getConnectionString } = require('./db');

const LEGACY_API = 'https://students.cs.niu.edu/~z1880434/csci467-legacy-api/csci467-legacy-api';
const STARTING_STOCK = { min: 10, max: 100 };

// Starting shipping and handling charges. The admin interface can change them.
const DEFAULT_BRACKETS = [
    { min: 0, max: 5, charge: 5.0 },
    { min: 5, max: 20, charge: 10.0 },
    { min: 20, max: 50, charge: 20.0 },
    { min: 50, max: null, charge: 35.0 },
];

function randomStock() {
    const { min, max } = STARTING_STOCK;
    return min + Math.floor(Math.random() * (max - min + 1));
}

async function main() {
    const res = await fetch(`${LEGACY_API}/get_all_parts.php`);
    if (!res.ok) throw new Error(`Legacy API returned HTTP ${res.status}`);
    const parts = await res.json();
    console.log(`Legacy catalog: ${parts.length} parts`);

    const client = new Client({ connectionString: getConnectionString('DATABASE_URL_UNPOOLED') });
    await client.connect();
    try {
        await client.query('BEGIN');

        let added = 0;
        for (const part of parts) {
            const result = await client.query(
                `INSERT INTO inventory (part_number, quantity_on_hand)
                 VALUES ($1, $2) ON CONFLICT (part_number) DO NOTHING`,
                [part.number, randomStock()]
            );
            added += result.rowCount;
        }
        console.log(`Inventory: added ${added} new parts (${parts.length - added} already present)`);

        const { rows } = await client.query('SELECT count(*)::int AS n FROM shipping_bracket');
        if (rows[0].n === 0) {
            for (const b of DEFAULT_BRACKETS) {
                await client.query(
                    'INSERT INTO shipping_bracket (min_weight, max_weight, charge) VALUES ($1, $2, $3)',
                    [b.min, b.max, b.charge]
                );
            }
            console.log(`Shipping brackets: added ${DEFAULT_BRACKETS.length} defaults`);
        } else {
            console.log(`Shipping brackets: ${rows[0].n} already set, left unchanged`);
        }

        await client.query('COMMIT');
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
