/* AI USAGE DISCLAIMER
 * Citation: AI-Generated Code
 * Tool: Claude
 * Date: 12/3/2026
 * Prompt: Are there orders in the Neon database or in the legacy database? Can you add mock data
 * for those sections?
 * Code Usage: Neither database had any orders yet, so the warehouse order pages had nothing to show.
 * This script adds mock orders (and their items) to the Neon database so we can build and test the
 * order list, packing lists and other workstation features before the checkout saves real orders.
 */

// Adds MOCK customer orders (and their line items) for testing the order pages.
// Mock orders are marked by an authorization_number starting with "MOCK-".
//
//   npm run db:seed-orders            add mock orders (skipped if they already exist)
//   npm run db:seed-orders -- --reset delete the mock orders, then add them again
//   npm run db:seed-orders -- --remove delete the mock orders only
//
// Parts, prices and weights come from the legacy catalog; shipping charges come
// from the shipping_bracket table. Inventory quantities are NOT changed.
const { Client } = require('pg');
const { getConnectionString } = require('./db');

const LEGACY_API = 'https://students.cs.niu.edu/~z1880434/csci467-legacy-api/csci467-legacy-api';
const MOCK_PREFIX = 'MOCK-';

// Fake customers. Emails use example.com, which can never receive mail.
const MOCK_ORDERS = [
    { name: 'Jordan Lee',     email: 'jordan.lee@example.com',  street: '101 Main St',      city: 'DeKalb',     state: 'IL', zip: '60115', daysAgo: 1,  shipped: false, items: [[1, 1], [5, 2]] },
    { name: 'Sam Rivera',     email: 'sam.rivera@example.com',  street: '42 Oak Ave',       city: 'Sycamore',   state: 'IL', zip: '60178', daysAgo: 2,  shipped: false, items: [[12, 4]] },
    { name: 'Taylor Brooks',  email: 'taylor.b@example.com',    street: '9 Lincoln Hwy',    city: 'Rockford',   state: 'IL', zip: '61101', daysAgo: 3,  shipped: false, items: [[20, 1], [33, 1], [47, 3]] },
    { name: 'Casey Morgan',   email: 'casey.m@example.com',     street: '780 Elm St',       city: 'Naperville', state: 'IL', zip: '60540', daysAgo: 5,  shipped: false,  items: [[8, 2]] },
    { name: 'Riley Chen',     email: 'riley.chen@example.com',  street: '15 Lake Shore Dr', city: 'Chicago',    state: 'IL', zip: '60611', daysAgo: 7,  shipped: false,  items: [[60, 1], [61, 1]] },
    { name: 'Avery Patel',    email: 'avery.p@example.com',     street: '303 Prairie Rd',   city: 'Aurora',     state: 'IL', zip: '60505', daysAgo: 10, shipped: true,  items: [[75, 5], [2, 1]] },
    { name: 'Morgan Davis',   email: 'morgan.d@example.com',    street: '6 College Ave',    city: 'Madison',    state: 'WI', zip: '53703', daysAgo: 12, shipped: false, items: [[90, 2], [100, 1], [110, 1], [3, 2]] },
    { name: 'Jamie Nguyen',   email: 'jamie.n@example.com',     street: '220 River Rd',     city: 'Elgin',      state: 'IL', zip: '60120', daysAgo: 15, shipped: true,  items: [[125, 1]] },
];

async function fetchPart(number) {
    const res = await fetch(`${LEGACY_API}/get_part_by_number.php?number=${number}`);
    if (!res.ok) throw new Error(`Legacy API returned HTTP ${res.status} for part ${number}`);
    return res.json();
}

function shippingFor(weight, brackets) {
    const b = brackets.find(
        (b) => weight >= Number(b.min_weight) && (b.max_weight === null || weight < Number(b.max_weight))
    );
    return b ? Number(b.charge) : 0;
}

const round2 = (n) => Math.round(n * 100) / 100;

async function removeMock(client) {
    const { rowCount } = await client.query(
        'DELETE FROM customer_order WHERE authorization_number LIKE $1',
        [`${MOCK_PREFIX}%`]
    );
    console.log(`Removed ${rowCount} mock orders (their items are removed with them)`);
}

async function main() {
    const reset = process.argv.includes('--reset');
    const removeOnly = process.argv.includes('--remove');

    const client = new Client({ connectionString: getConnectionString('DATABASE_URL_UNPOOLED') });
    await client.connect();
    try {
        await client.query('BEGIN');

        if (reset || removeOnly) await removeMock(client);
        if (removeOnly) {
            await client.query('COMMIT');
            return;
        }

        const existing = await client.query(
            'SELECT count(*)::int AS n FROM customer_order WHERE authorization_number LIKE $1',
            [`${MOCK_PREFIX}%`]
        );
        if (existing.rows[0].n > 0) {
            console.log(`${existing.rows[0].n} mock orders already exist. Use --reset to recreate them.`);
            await client.query('ROLLBACK');
            return;
        }

        const { rows: brackets } = await client.query('SELECT * FROM shipping_bracket');
        const { rows: inv } = await client.query('SELECT part_number FROM inventory');
        const inInventory = new Set(inv.map((r) => r.part_number));

        // Fetch every part the mock orders use from the legacy catalog.
        const numbers = [...new Set(MOCK_ORDERS.flatMap((o) => o.items.map(([n]) => n)))];
        const parts = {};
        for (const n of numbers) {
            if (!inInventory.has(n)) throw new Error(`Part ${n} is not in inventory; run npm run db:seed first`);
            parts[n] = await fetchPart(n);
        }

        for (const [i, o] of MOCK_ORDERS.entries()) {
            const items = o.items.map(([n, qty]) => ({ part: parts[n], qty }));
            const subtotal = round2(items.reduce((s, it) => s + it.part.price * it.qty, 0));
            const weight = round2(items.reduce((s, it) => s + it.part.weight * it.qty, 0));
            const shipping = shippingFor(weight, brackets);
            const total = round2(subtotal + shipping);

            const orderedAt = new Date(Date.now() - o.daysAgo * 24 * 60 * 60 * 1000);
            const shippedAt = o.shipped ? new Date(orderedAt.getTime() + 24 * 60 * 60 * 1000) : null;

            const { rows } = await client.query(
                `INSERT INTO customer_order
                   (customer_name, email, street, city, state, zip, subtotal, total_weight,
                    shipping_charge, total, authorization_number, status, ordered_at, shipped_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
                 RETURNING id`,
                [o.name, o.email, o.street, o.city, o.state, o.zip, subtotal, weight, shipping, total,
                 `${MOCK_PREFIX}${String(i + 1).padStart(4, '0')}`,
                 o.shipped ? 'shipped' : 'authorized', orderedAt, shippedAt]
            );

            for (const it of items) {
                await client.query(
                    `INSERT INTO order_item (order_id, part_number, description, quantity, unit_price, unit_weight)
                     VALUES ($1,$2,$3,$4,$5,$6)`,
                    [rows[0].id, it.part.number, it.part.description, it.qty, it.part.price, it.part.weight]
                );
            }
            console.log(`Order ${rows[0].id}: ${o.name}, ${items.length} item(s), $${total.toFixed(2)} (${o.shipped ? 'shipped' : 'authorized'})`);
        }

        await client.query('COMMIT');
        console.log(`Added ${MOCK_ORDERS.length} mock orders`);
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        await client.end();
    }
}

main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
});
