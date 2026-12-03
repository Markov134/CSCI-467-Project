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

// Client for the legacy product database API (read-only catalog, customers,
// and the credit card / purchase order processors).
const LEGACY_API =
    process.env.LEGACY_API_URL ||
    'https://students.cs.niu.edu/~z1880434/csci467-legacy-api/csci467-legacy-api';

// An error from the legacy API, carrying the HTTP status it returned.
class LegacyError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function handle(res) {
    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new LegacyError(res.status, data?.error || `Legacy API returned HTTP ${res.status}`);
    }
    return data;
}

async function legacyGet(file, params = {}) {
    const url = new URL(`${LEGACY_API}/${file}`);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    return handle(await fetch(url));
}

async function legacyPost(file, body) {
    return handle(
        await fetch(`${LEGACY_API}/${file}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        })
    );
}

module.exports = {
    LegacyError,
    getAllParts: () => legacyGet('get_all_parts.php'),
    getPart: (number) => legacyGet('get_part_by_number.php', { number }),
    getParts: (numbers) => legacyGet('get_multiple_parts.php', { numbers: numbers.join(',') }),
    searchParts: (q) => legacyGet('search_parts.php', { q }),
    getAllCustomers: () => legacyGet('get_all_customers.php'),
    getCustomer: (id) => legacyGet('get_customer_by_id.php', { id }),
    searchCustomers: (q) => legacyGet('search_customers.php', { q }),
    authorizeCreditCard: (body) => legacyPost('authorize_credit_card.php', body),
    processPurchaseOrder: (body) => legacyPost('process_purchase_order.php', body),
};
