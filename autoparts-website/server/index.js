// API server: the React app (npm start) proxies /api/* here.
const crypto = require('crypto');
const { promisify } = require('util');
const express = require('express');
const { pool } = require('./db');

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

const port = Number(process.env.API_PORT) || 3001;
app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
});
