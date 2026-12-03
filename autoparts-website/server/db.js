// Shared Postgres helpers for the API server.
const { Pool } = require('pg');

// Neon URLs use sslmode=require, which pg 8 already treats as verify-full.
// Say so explicitly to keep that behavior and silence pg's deprecation warning.
function withVerifiedSsl(url) {
    return url.replace(/sslmode=require\b/, 'sslmode=verify-full');
}

function getConnectionString(name) {
    const url = process.env[name];
    if (!url) {
        throw new Error(`${name} is not set. Run \`neon env pull\` or add it to .env.`);
    }
    return withVerifiedSsl(url);
}

// Pooled connection string (DATABASE_URL) for normal app traffic.
const pool = new Pool({
    connectionString: getConnectionString('DATABASE_URL'),
    max: 10,
});

module.exports = { pool, getConnectionString };
