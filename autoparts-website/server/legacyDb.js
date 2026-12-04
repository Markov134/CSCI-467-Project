/* AI USAGE DISCLAIMER
 * Citation: AI-Generated Code
 * Tool: Claude
 * Date: 12/4/2026
 * Prompt: Make it so the add a delivery uses the new database instead of the server.
 * Code Usage: The legacy API server was down, so the Add Delivery page could not load parts
 * or check a part number. This reads the parts from the legacy_part table in our own
 * database (imported by server/import-legacy.js) instead of from the legacy server.
 */

// Legacy parts read from our database copy (legacy_part) instead of the legacy
// API. Returns the same fields the legacy API does, so pages need no changes.
const { pool } = require('./db');
const { LegacyError } = require('./legacy');

const PART_COLUMNS = `number, description, price::float8 AS price, weight::float8 AS weight,
                      picture_url AS "pictureURL"`;

async function getAllParts() {
    const { rows } = await pool.query(`SELECT ${PART_COLUMNS} FROM legacy_part ORDER BY number`);
    return rows;
}

// Throws a 404 if there is no such part, like the legacy API.
async function getPart(number) {
    const { rows: [part] } = await pool.query(
        `SELECT ${PART_COLUMNS} FROM legacy_part WHERE number = $1`,
        [number]
    );
    if (!part) throw new LegacyError(404, `Part #${number} was not found.`);
    return part;
}

module.exports = { getAllParts, getPart };
