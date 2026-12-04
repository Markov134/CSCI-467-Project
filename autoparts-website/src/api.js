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

// Functions React pages use to talk to our API server (server/index.js).
// Each one returns the JSON data, or throws an Error with the server's message.
//
//   import { getParts } from '../../api';
//   const parts = await getParts({ q: 'wiper' });

async function request(path, options) {
    const res = await fetch(path, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Request failed (HTTP ${res.status})`);
    return data;
}

function post(path, body) {
    return request(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}

// Parts: legacy details + `quantity` on hand.
// getParts()                       all parts
// getParts({ q: 'wiper' })         search by description
// getParts({ numbers: [1, 2, 5] }) several parts by number
export function getParts({ q, numbers } = {}) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (numbers) params.set('numbers', numbers.join(','));
    const query = params.toString();
    return request(`/api/parts${query ? `?${query}` : ''}`);
}

export function getPart(number) {
    return request(`/api/parts/${number}`);
}

// Customers (legacy).
export function getCustomers({ q } = {}) {
    return request(q ? `/api/customers?q=${encodeURIComponent(q)}` : '/api/customers');
}

export function getCustomer(id) {
    return request(`/api/customers/${id}`);
}

// Legacy processors.
export function authorizeCreditCard(details) {
    return post('/api/credit-card/authorize', details);
}

export function processPurchaseOrder(details) {
    return post('/api/purchase-orders', details);
}

// Receiving desk: add a delivery of one part to inventory.
// Returns { part_number, quantity_received, previous_quantity, quantity_on_hand, receipt }.
export function receiveDelivery(partNumber, quantity) {
    return post('/api/inventory/receive', { part_number: partNumber, quantity });
}

// Order emails: type is 'confirmation' (after checkout) or 'shipped'.
// Returns { sent: true, previewUrl } where previewUrl links to the test
// inbox copy while no real email account is set up.
export function sendOrderEmail(orderId, type) {
    return post(`/api/orders/${orderId}/email`, { type });
}

// Neon database (read): rows from one of our tables.
// Tables: inventory, inventory_receipt, shipping_bracket, customer_order,
//         order_item, app_user
//
// getTable('shipping_bracket')                       all rows
// getTable('customer_order', { status: 'shipped' })  only shipped orders
// getTable('order_item', { order_id: 3 })            items in order 3
//
// NUMERIC columns (prices, weights, charges) arrive as strings such as
// "10.00": use Number(value) before doing math.
export function getTable(table, filters = {}) {
    return request(tablePath(table, filters));
}

// Neon database (write). The database still enforces its rules (no negative
// stock, no overlapping brackets, valid status...), and a broken rule comes
// back as a thrown Error with the reason.
//
// insertRow('shipping_bracket', { min_weight: 100, max_weight: null, charge: 50 })
//   -> the new row (with its id)
// updateRows('inventory', { part_number: 2 }, { quantity_on_hand: 80 })
//   -> array of the changed rows
// deleteRows('shipping_bracket', { id: 5 })
//   -> array of the deleted rows
//
// updateRows and deleteRows require at least one filter, so a whole table
// can't be changed by accident.
export function insertRow(table, values) {
    return post(`/api/db/${table}`, values);
}

export function updateRows(table, filters, values) {
    return request(tablePath(table, filters), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
    });
}

export function deleteRows(table, filters) {
    return request(tablePath(table, filters), { method: 'DELETE' });
}

function tablePath(table, filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return `/api/db/${table}${query ? `?${query}` : ''}`;
}
