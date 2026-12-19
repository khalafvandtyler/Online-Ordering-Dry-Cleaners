-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DROP TABLE IF EXISTS dccove_backend_supported_country;
CREATE TABLE dccove_backend_supported_country (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',
    name            VARCHAR(255) NOT NULL,
    country_code    VARCHAR(255) NOT NULL,
    region_code     VARCHAR(255) NOT NULL,
    currency        VARCHAR(255) NOT NULL,
    phone_code      VARCHAR(255) NOT NULL,
    CONSTRAINT unique_index_name UNIQUE (name)
);

INSERT INTO dccove_backend_supported_country (id, name, country_code, region_code, currency, phone_code)
VALUES
(gen_random_uuid(), 'Canada', 'CA', 'CA', 'CAD', '+1'),
(gen_random_uuid(), 'United States', 'US', 'US', 'USD', '+1');

-- ============================================================
-- INSERT SUPPORTED COUNTRIES
-- ============================================================

-- INSERT INTO dccove_backend_supported_country (id, name, country_code, region_code, currency, phone_code)
-- VALUES
-- (gen_random_uuid(), 'Australia', 'AU', 'AU', 'AUD', '+61'),
-- (gen_random_uuid(), 'Austria', 'AT', 'EU', 'EUR', '+43'),
-- (gen_random_uuid(), 'Belgium', 'BE', 'EU', 'EUR', '+32'),
-- (gen_random_uuid(), 'Brazil', 'BR', 'BR', 'BRL', '+55'),
-- (gen_random_uuid(), 'Canada', 'CA', 'CA', 'CAD', '+1'),
-- (gen_random_uuid(), 'Croatia', 'HR', 'EU', 'EUR', '+385'),
-- (gen_random_uuid(), 'Czech Republic', 'CZ', 'EU', 'CZK', '+420'),
-- (gen_random_uuid(), 'Denmark', 'DK', 'EU', 'DKK', '+45'),
-- (gen_random_uuid(), 'Estonia', 'EE', 'EU', 'EUR', '+372'),
-- (gen_random_uuid(), 'Finland', 'FI', 'EU', 'EUR', '+358'),
-- (gen_random_uuid(), 'France', 'FR', 'EU', 'EUR', '+33'),
-- (gen_random_uuid(), 'Germany', 'DE', 'EU', 'EUR', '+49'),
-- (gen_random_uuid(), 'Greece', 'GR', 'EU', 'EUR', '+30'),
-- (gen_random_uuid(), 'Hong Kong', 'HK', 'HK', 'HKD', '+852'),
-- (gen_random_uuid(), 'Hungary', 'HU', 'EU', 'HUF', '+36'),
-- (gen_random_uuid(), 'India', 'IN', 'IN', 'INR', '+91'),
-- (gen_random_uuid(), 'Ireland', 'IE', 'EU', 'EUR', '+353'),
-- (gen_random_uuid(), 'Italy', 'IT', 'EU', 'EUR', '+39'),
-- (gen_random_uuid(), 'Lithuania', 'LT', 'EU', 'EUR', '+370'),
-- (gen_random_uuid(), 'Luxembourg', 'LU', 'EU', 'EUR', '+352'),
-- (gen_random_uuid(), 'Malta', 'MT', 'EU', 'EUR', '+356'),
-- (gen_random_uuid(), 'Mexico', 'MX', 'MX', 'MXN', '+52'),
-- (gen_random_uuid(), 'Netherlands', 'NL', 'EU', 'EUR', '+31'),
-- (gen_random_uuid(), 'New Zealand', 'NZ', 'NZ', 'NZD', '+64'),
-- (gen_random_uuid(), 'Norway', 'NO', 'NO', 'NOK', '+47'),
-- (gen_random_uuid(), 'Poland', 'PL', 'EU', 'PLN', '+48'),
-- (gen_random_uuid(), 'Portugal', 'PT', 'EU', 'EUR', '+351'),
-- (gen_random_uuid(), 'Romania', 'RO', 'EU', 'RON', '+40'),
-- (gen_random_uuid(), 'Slovakia', 'SK', 'EU', 'EUR', '+421'),
-- (gen_random_uuid(), 'Slovenia', 'SI', 'EU', 'EUR', '+386'),
-- (gen_random_uuid(), 'Spain', 'ES', 'EU', 'EUR', '+34'),
-- (gen_random_uuid(), 'Sweden', 'SE', 'EU', 'SEK', '+46'),
-- (gen_random_uuid(), 'Switzerland', 'CH', 'CH', 'CHF', '+41'),
-- (gen_random_uuid(), 'United Arab Emirates', 'AE', 'AE', 'AED', '+971'),
-- (gen_random_uuid(), 'United Kingdom', 'GB', 'GB', 'GBP', '+44'),
-- (gen_random_uuid(), 'United States', 'US', 'US', 'USD', '+1');
