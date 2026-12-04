/* AI USAGE DISCLAIMER
 * Citation: AI-Generated Code
 * Tool: Claude
 * Date: 12/2/2026
 * Prompt: How do I connect the legacy database to a React website? How can I access all of 
 * the endpoints easily within React in order to have access to the legacy data?
 * Code Usage: We needed this code to see how to connect the legacy database to our website and since 
 * none of us have used React before, we wanted to find a way to do it easily. This allows us to access
 * the endpoints in our React pages and code the functionality that the project requres. 
 */

// API server: the React app (npm start) proxies /api/* here.
const crypto = require('crypto');
const { promisify } = require('util');
const express = require('express');
const { pool } = require('./db');
const legacy = require('./legacy');
const legacyDb = require('./legacyDb');
const { sendEmail, orderEmail } = require('./email');

const scrypt = promisify(crypto.scrypt);
const app = express();
app.use(express.json());

async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const hash = await scrypt(password, salt, 64);
    return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
    const [saltHex, hashHex] = stored.split(':');
    const expected = Buffer.from(hashHex, 'hex');
    const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
    return crypto.timingSafeEqual(expected, actual);
}

function readCredentials(body) {
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    return { email, password };
}

app.get('/api/health', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT now() AS time, current_database() AS database');
        res.json({ ok: true, ...rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, message: 'Database unreachable' });
    }
});

app.post('/api/auth/register', async (req, res) => {
    const { email, password } = readCredentials(req.body);
    if (!email || password.length < 8) {
        return res.status(400).json({ message: 'Enter an email and a password of at least 8 characters.' });
    }
    try {
        const passwordHash = await hashPassword(password);
        const { rows } = await pool.query(
            'INSERT INTO app_user (email, password_hash) VALUES ($1, $2) RETURNING id, email',
            [email, passwordHash]
        );
        res.status(201).json({ user: rows[0] });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ message: 'An account with that email already exists.' });
        }
        console.error(err);
        res.status(500).json({ message: 'Could not create account.' });
    }
});

app.post('/api/auth/signin', async (req, res) => {
    const { email, password } = readCredentials(req.body);
    if (!email || !password) {
        return res.status(400).json({ message: 'Enter both your email and password.' });
    }
    try {
        const { rows } = await pool.query(
            'SELECT id, email, password_hash FROM app_user WHERE email = $1',
            [email]
        );
        const user = rows[0];
        if (!user || !(await verifyPassword(password, user.password_hash))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }
        res.json({ user: { id: user.id, email: user.email } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not sign in.' });
    }
});

// ---------------------------------------------------------------------------
// Parts: legacy catalog details + quantity on hand from our inventory table.
// ---------------------------------------------------------------------------

// Adds `quantity` (quantity on hand) to each legacy part.
async function withQuantities(parts) {
    if (parts.length === 0) return [];
    const { rows } = await pool.query(
        'SELECT part_number, quantity_on_hand FROM inventory WHERE part_number = ANY($1)',
        [parts.map((p) => p.number)]
    );
    const stock = new Map(rows.map((r) => [r.part_number, r.quantity_on_hand]));
    return parts.map((p) => ({ ...p, quantity: stock.get(p.number) ?? 0 }));
}

function parsePositiveInt(value) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
}

// GET /api/parts               all parts
// GET /api/parts?q=wiper       search by description
// GET /api/parts?numbers=1,2,5 several parts by number
app.get('/api/parts', async (req, res) => {
    const { q, numbers } = req.query;
    let parts;
    if (numbers) {
        const list = String(numbers).split(',').map(parsePositiveInt);
        if (list.includes(null)) {
            return res.status(400).json({ message: 'numbers must be comma-separated part numbers.' });
        }
        parts = await legacy.getParts(list);
    } else if (q) {
        parts = await legacy.searchParts(String(q));
    } else {
        // From our database copy of the legacy parts (see server/legacyDb.js).
        parts = await legacyDb.getAllParts();
    }
    res.json(await withQuantities(parts));
});

// GET /api/parts/2
app.get('/api/parts/:number', async (req, res) => {
    const number = parsePositiveInt(req.params.number);
    if (!number) return res.status(400).json({ message: 'Part number must be a positive integer.' });
    const [part] = await withQuantities([await legacy.getPart(number)]);
    res.json(part);
});

// ---------------------------------------------------------------------------
// Customers (legacy, read-only).
// ---------------------------------------------------------------------------

// GET /api/customers           all customers
// GET /api/customers?q=IBM     search
app.get('/api/customers', async (req, res) => {
    const { q } = req.query;
    res.json(q ? await legacy.searchCustomers(String(q)) : await legacy.getAllCustomers());
});

// GET /api/customers/1
app.get('/api/customers/:id', async (req, res) => {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ message: 'Customer id must be a positive integer.' });
    res.json(await legacy.getCustomer(id));
});

// ---------------------------------------------------------------------------
// Legacy processors. The request body is passed through as-is; see the
// assignment handout for the exact fields and the fictional test cards.
// The card number is never stored.
// ---------------------------------------------------------------------------

// POST /api/credit-card/authorize  { amount: "56.74", ...card fields }
app.post('/api/credit-card/authorize', async (req, res) => {
    res.json(await legacy.authorizeCreditCard(req.body));
});

// POST /api/purchase-orders  { order_id, amount: "56.74", ... }
app.post('/api/purchase-orders', async (req, res) => {
    res.json(await legacy.processPurchaseOrder(req.body));
});

// ---------------------------------------------------------------------------
// Receiving desk: add a delivery to inventory.
//
// POST /api/inventory/receive  { part_number: 2, quantity: 12 }
//
// Adds to the stored quantity in the database itself, so two deliveries
// received at the same time can't overwrite each other, and logs the
// delivery in inventory_receipt. Both happen together or not at all.
// ---------------------------------------------------------------------------
app.post('/api/inventory/receive', async (req, res) => {
    const partNumber = parsePositiveInt(req.body?.part_number);
    const quantity = parsePositiveInt(req.body?.quantity);
    if (!partNumber) return res.status(400).json({ message: 'part_number must be a positive integer.' });
    if (!quantity) return res.status(400).json({ message: 'Quantity must be a whole number greater than 0.' });

    await legacyDb.getPart(partNumber);

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const { rows: [stock] } = await client.query(
            `INSERT INTO inventory (part_number, quantity_on_hand) VALUES ($1, $2)
             ON CONFLICT (part_number)
             DO UPDATE SET quantity_on_hand = inventory.quantity_on_hand + EXCLUDED.quantity_on_hand,
                           updated_at = now()
             RETURNING part_number, quantity_on_hand`,
            [partNumber, quantity]
        );
        const { rows: [receipt] } = await client.query(
            `INSERT INTO inventory_receipt (part_number, quantity) VALUES ($1, $2)
             RETURNING id, part_number, quantity, received_at`,
            [partNumber, quantity]
        );
        await client.query('COMMIT');
        res.status(201).json({
            part_number: partNumber,
            quantity_received: quantity,
            previous_quantity: stock.quantity_on_hand - quantity,
            quantity_on_hand: stock.quantity_on_hand,
            receipt,
        });
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
});

// ---------------------------------------------------------------------------
// Order emails. The server builds the email from the saved order, so this
// can't be used to send any other message or to any other address.
//
// POST /api/orders/3/email  { type: "confirmation" }  after checkout
// POST /api/orders/3/email  { type: "shipped" }       after the order ships
// ---------------------------------------------------------------------------
const EMAIL_COLUMNS = {
    confirmation: 'confirmation_emailed_at',
    shipped: 'shipped_emailed_at',
};

app.post('/api/orders/:id/email', async (req, res) => {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ message: 'Order id must be a positive integer.' });

    const type = req.body?.type;
    const column = EMAIL_COLUMNS[type];
    if (!column) return res.status(400).json({ message: 'type must be "confirmation" or "shipped".' });

    const { rows: [order] } = await pool.query('SELECT * FROM customer_order WHERE id = $1', [id]);
    if (!order) return res.status(404).json({ message: `Order #${id} was not found.` });
    if (type === 'shipped' && order.status !== 'shipped') {
        return res.status(400).json({ message: `Order #${id} has not shipped yet.` });
    }

    const { rows: items } = await pool.query(
        'SELECT description, quantity, unit_price FROM order_item WHERE order_id = $1 ORDER BY part_number',
        [id]
    );

    const { subject, text } = orderEmail(type, order, items);
    let previewUrl;
    try {
        previewUrl = await sendEmail(order.email, subject, text);
    } catch (err) {
        console.error(err);
        return res.status(502).json({ message: 'The email could not be sent.' });
    }

    await pool.query(`UPDATE customer_order SET ${column} = now() WHERE id = $1`, [id]);
    res.json({ sent: true, previewUrl });
});

// ---------------------------------------------------------------------------
// Neon database: read and write rows in our tables from React.
//
// GET    /api/db/inventory?part_number=2      read rows (query params filter)
// POST   /api/db/shipping_bracket             insert one row  (JSON body)
// PATCH  /api/db/inventory?part_number=2      update matching rows (JSON body)
// DELETE /api/db/shipping_bracket?id=4        delete matching rows
//
// Only the tables and columns listed here can be used. "columns" can be
// read and filtered on; "writable" can be set by POST and PATCH. id columns
// are assigned by the database. app_user never exposes password_hash: create
// accounts through /api/auth/register.
//
// WARNING: there is no login check here, so anyone who can reach the server
// can change data. Fine while developing; lock it down before deploying.
// ---------------------------------------------------------------------------
const TABLES = {
    inventory: {
        columns: ['part_number', 'quantity_on_hand', 'updated_at'],
        writable: ['part_number', 'quantity_on_hand', 'updated_at'],
        orderBy: 'part_number',
    },
    inventory_receipt: {
        columns: ['id', 'part_number', 'quantity', 'received_at', 'received_by'],
        writable: ['part_number', 'quantity', 'received_at', 'received_by'],
        orderBy: 'id',
    },
    shipping_bracket: {
        columns: ['id', 'min_weight', 'max_weight', 'charge'],
        writable: ['min_weight', 'max_weight', 'charge'],
        orderBy: 'min_weight',
    },
    customer_order: {
        columns: [
            'id', 'user_id', 'customer_name', 'email', 'street', 'city', 'state', 'zip',
            'subtotal', 'total_weight', 'shipping_charge', 'total', 'authorization_number',
            'status', 'ordered_at', 'shipped_at', 'confirmation_emailed_at', 'shipped_emailed_at',
        ],
        writable: [
            'user_id', 'customer_name', 'email', 'street', 'city', 'state', 'zip',
            'subtotal', 'total_weight', 'shipping_charge', 'total', 'authorization_number',
            'status', 'ordered_at', 'shipped_at', 'confirmation_emailed_at', 'shipped_emailed_at',
        ],
        orderBy: 'id',
    },
    order_item: {
        columns: ['order_id', 'part_number', 'description', 'quantity', 'unit_price', 'unit_weight'],
        writable: ['order_id', 'part_number', 'description', 'quantity', 'unit_price', 'unit_weight'],
        orderBy: 'order_id, part_number',
    },
    app_user: {
        columns: ['id', 'email', 'role', 'created_at'],
        writable: ['email', 'role'],
        orderBy: 'id',
    },
};

class BadRequest extends Error {}

function getTableConfig(name) {
    const table = TABLES[name];
    if (!table) {
        throw new BadRequest(`Unknown table "${name}". Use one of: ${Object.keys(TABLES).join(', ')}`);
    }
    return table;
}

// Turns query params into "col = $n AND ..." starting after the given values.
function buildWhere(table, query, values) {
    const filters = [];
    for (const [column, value] of Object.entries(query)) {
        if (!table.columns.includes(column)) {
            throw new BadRequest(`Unknown column "${column}". Use one of: ${table.columns.join(', ')}`);
        }
        values.push(String(value));
        filters.push(`${column} = $${values.length}`);
    }
    return filters;
}

// Checks the JSON body: a non-empty object whose keys are writable columns.
function readBody(table, body) {
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
        throw new BadRequest('Send a JSON object of column: value pairs.');
    }
    for (const column of Object.keys(body)) {
        if (!table.writable.includes(column)) {
            throw new BadRequest(`Column "${column}" can't be written. Writable: ${table.writable.join(', ')}`);
        }
    }
    return body;
}

// Update and delete must say which rows: refuse to touch a whole table.
function requireFilters(filters) {
    if (filters.length === 0) {
        throw new BadRequest('Add at least one filter, e.g. ?id=3, so the whole table is not changed.');
    }
}

app.get('/api/db/:table', async (req, res) => {
    const table = getTableConfig(req.params.table);
    const values = [];
    const filters = buildWhere(table, req.query, values);
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const { rows } = await pool.query(
        `SELECT ${table.columns.join(', ')} FROM ${req.params.table} ${where} ORDER BY ${table.orderBy}`,
        values
    );
    res.json(rows);
});

app.post('/api/db/:table', async (req, res) => {
    const table = getTableConfig(req.params.table);
    const body = readBody(table, req.body);
    const columns = Object.keys(body);
    const values = Object.values(body);
    const placeholders = columns.map((_, i) => `$${i + 1}`);
    const { rows } = await pool.query(
        `INSERT INTO ${req.params.table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')})
         RETURNING ${table.columns.join(', ')}`,
        values
    );
    res.status(201).json(rows[0]);
});

app.patch('/api/db/:table', async (req, res) => {
    const table = getTableConfig(req.params.table);
    const body = readBody(table, req.body);
    const values = Object.values(body);
    const sets = Object.keys(body).map((column, i) => `${column} = $${i + 1}`);
    const filters = buildWhere(table, req.query, values);
    requireFilters(filters);
    const { rows } = await pool.query(
        `UPDATE ${req.params.table} SET ${sets.join(', ')} WHERE ${filters.join(' AND ')}
         RETURNING ${table.columns.join(', ')}`,
        values
    );
    res.json(rows);
});

app.delete('/api/db/:table', async (req, res) => {
    const table = getTableConfig(req.params.table);
    const values = [];
    const filters = buildWhere(table, req.query, values);
    requireFilters(filters);
    const { rows } = await pool.query(
        `DELETE FROM ${req.params.table} WHERE ${filters.join(' AND ')} RETURNING ${table.columns.join(', ')}`,
        values
    );
    res.json(rows);
});

// Errors thrown by any route above end up here.
app.use((err, req, res, next) => {
    if (err instanceof legacy.LegacyError) {
        // Legacy said the request was bad (4xx): pass its message on.
        // Legacy itself failed (5xx): report a bad gateway.
        const status = err.status >= 400 && err.status < 500 ? err.status : 502;
        return res.status(status).json({ message: err.message });
    }
    if (err instanceof BadRequest) {
        return res.status(400).json({ message: err.message });
    }
    // Postgres rejected the data: wrong type (22xxx) or a broken rule (23xxx),
    // e.g. ?part_number=abc, negative stock, duplicate key, overlapping bracket.
    if (typeof err.code === 'string' && /^2[23]/.test(err.code)) {
        let message = err.detail || err.message;
        if (err.code === '23514') message = `Value breaks the rule "${err.constraint}".`;
        if (err.code === '23502') message = `Missing a value for "${err.column}".`;
        if (err.code === '23P01') message = `${err.detail} (shipping brackets can't overlap)`;
        return res.status(400).json({ message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong on the server.' });
});

const port = Number(process.env.API_PORT) || 3001;
app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
});
