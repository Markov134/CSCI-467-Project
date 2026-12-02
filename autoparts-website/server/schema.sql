-- Tables owned by our app (the parts catalog and customers live in the legacy API).
CREATE TABLE IF NOT EXISTS app_user (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
