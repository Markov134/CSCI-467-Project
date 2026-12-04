-- Database for the new Product System.
--
-- The legacy database (read through the legacy API) owns the product catalog:
-- part number, description, price, weight and picture. This database stores
-- only what the legacy system does not have. Tables link to legacy parts by
-- part_number (= the legacy "number" field).
--
-- Safe to run more than once: `npm run db:init`.

/* AI USAGE DISCLAIMER
 * Citation: AI-Generated Code
 * Tool: Claude
 * Date: 12/4/2026
 * Prompt: Can you help me add this legacy data into the database?
 * Code Usage: The legacy API server was down, so we needed tables in our own database to
 * hold a copy of the legacy customers and parts. This covers only the legacy_customer and
 * legacy_part tables below, which server/import-legacy.js fills from server/legacy-data.sql.
 */
-- ---------------------------------------------------------------------------
-- Copy of the legacy database (customers and parts), imported from
-- server/legacy-data.sql with `npm run db:import-legacy`. Same rows and
-- columns as the legacy tables; pictureURL is named picture_url here.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS legacy_customer (
    id      INTEGER PRIMARY KEY,
    name    VARCHAR(50),
    city    VARCHAR(50),
    street  VARCHAR(50),
    contact VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS legacy_part (
    number      INTEGER PRIMARY KEY,
    description VARCHAR(50),
    price       NUMERIC(8, 2),
    weight      NUMERIC(4, 2) NOT NULL DEFAULT 2.00,
    picture_url VARCHAR(50) NOT NULL DEFAULT 'http://blitz.cs.niu.edu/pics/any.jpg'
);

-- ---------------------------------------------------------------------------
-- Website accounts (Register / Sign In pages).
-- role decides which interface someone may use.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_user (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE app_user
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'customer';
DO $$ BEGIN
    ALTER TABLE app_user ADD CONSTRAINT app_user_role_check
        CHECK (role IN ('customer', 'warehouse', 'receiving', 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------------------
-- Inventory: quantity on hand for each legacy part.
-- Shown to customers as "available quantity"; increased at the receiving
-- desk; decreased when an order is placed.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inventory (
    part_number      INTEGER PRIMARY KEY,
    quantity_on_hand INTEGER NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Receiving desk log: one row each time a delivery is added to inventory.
CREATE TABLE IF NOT EXISTS inventory_receipt (
    id          SERIAL PRIMARY KEY,
    part_number INTEGER NOT NULL REFERENCES inventory (part_number),
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    received_by INTEGER REFERENCES app_user (id)
);

-- ---------------------------------------------------------------------------
-- Shipping and handling charges by total order weight (admin interface).
-- A bracket covers min_weight <= weight < max_weight; max_weight NULL means
-- "and up". Brackets cannot overlap.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS shipping_bracket (
    id         SERIAL PRIMARY KEY,
    min_weight NUMERIC(10, 2) NOT NULL CHECK (min_weight >= 0),
    max_weight NUMERIC(10, 2) CHECK (max_weight IS NULL OR max_weight > min_weight),
    charge     NUMERIC(10, 2) NOT NULL CHECK (charge >= 0),
    CONSTRAINT shipping_bracket_no_overlap
        EXCLUDE USING gist (numrange(min_weight, max_weight, '[)') WITH &&)
);

-- ---------------------------------------------------------------------------
-- Customer orders.
-- An order is stored once its credit card is authorized (status 'authorized'),
-- then becomes 'shipped' when the warehouse packs and ships it.
-- Only the authorization number is kept, never the card number.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customer_order (
    id                     SERIAL PRIMARY KEY,
    user_id                INTEGER REFERENCES app_user (id),
    customer_name          VARCHAR(100) NOT NULL,
    email                  VARCHAR(254) NOT NULL,
    street                 VARCHAR(200) NOT NULL,
    city                   VARCHAR(100) NOT NULL,
    state                  VARCHAR(50)  NOT NULL,
    zip                    VARCHAR(20)  NOT NULL,
    subtotal               NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    total_weight           NUMERIC(10, 2) NOT NULL CHECK (total_weight >= 0),
    shipping_charge        NUMERIC(10, 2) NOT NULL CHECK (shipping_charge >= 0),
    total                  NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    authorization_number   VARCHAR(100) NOT NULL,
    status                 VARCHAR(20) NOT NULL DEFAULT 'authorized'
                           CHECK (status IN ('authorized', 'shipped')),
    ordered_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    shipped_at             TIMESTAMPTZ,
    confirmation_emailed_at TIMESTAMPTZ,
    shipped_emailed_at     TIMESTAMPTZ,
    CHECK ((status = 'shipped') = (shipped_at IS NOT NULL))
);

-- Admin search: by date range, status, price range.
CREATE INDEX IF NOT EXISTS customer_order_ordered_at_idx ON customer_order (ordered_at);
CREATE INDEX IF NOT EXISTS customer_order_status_idx     ON customer_order (status);
CREATE INDEX IF NOT EXISTS customer_order_total_idx      ON customer_order (total);

-- Line items. Description, price and weight are copied from the legacy
-- catalog when the order is placed, so packing lists and invoices stay
-- correct even if the catalog changes later.
CREATE TABLE IF NOT EXISTS order_item (
    order_id    INTEGER NOT NULL REFERENCES customer_order (id) ON DELETE CASCADE,
    part_number INTEGER NOT NULL REFERENCES inventory (part_number),
    description VARCHAR(200) NOT NULL,
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    unit_price  NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    unit_weight NUMERIC(10, 2) NOT NULL CHECK (unit_weight >= 0),
    PRIMARY KEY (order_id, part_number)
);
