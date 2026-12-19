
DROP TABLE IF EXISTS dccove_backend_business_hour;
CREATE TABLE dccove_backend_business_hour (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    day_of_week     VARCHAR(255),
    open_time       VARCHAR(255),
    close_time      VARCHAR(255),

    store_id        VARCHAR(36)
);
CREATE INDEX business_hour_id_store_id_index ON dccove_backend_business_hour (id, store_id);
CREATE INDEX business_hour_store_day_open_index ON dccove_backend_business_hour (store_id, day_of_week, open_time);

DROP TABLE IF EXISTS dccove_backend_customer;
CREATE TABLE dccove_backend_customer (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    first_name      VARCHAR(255),
    last_name       VARCHAR(255),

    unit            VARCHAR(255),
    buzzer          VARCHAR(255),
    street_address  VARCHAR(255),
    city            VARCHAR(255),
    state           VARCHAR(255),
    country         VARCHAR(255),
    postal_code     VARCHAR(255),

    phone           VARCHAR(255),
    email           VARCHAR(255),

    store_id        VARCHAR(36)
);

DROP TABLE IF EXISTS dccove_backend_delivery;
CREATE TABLE dccove_backend_delivery (
    id                      VARCHAR(36) PRIMARY KEY,
    creator_id              VARCHAR(36),
    updater_id              VARCHAR(36),
    created_time            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time            TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted              BOOLEAN DEFAULT FALSE,
    data_version            VARCHAR(36) NOT NULL DEFAULT 'v1',

    type                    VARCHAR(255),
    quote_id                VARCHAR(255),
    quote_expiry_date_time  TIMESTAMP(3),
    quote_cost              DECIMAL(12, 2),
    quote_provider_name     VARCHAR(255),
    provider_name           VARCHAR(255),
    provider_delivery_id    VARCHAR(255),
    tracking_url            VARCHAR(5000),
    scheduled_date_time     TIMESTAMP(3),
    package_count           BIGINT,
    package_size            VARCHAR(255),

    order_id                VARCHAR(36)
);
CREATE INDEX delivery_id_order_id_index ON dccove_backend_delivery (id, order_id);

DROP TABLE IF EXISTS dccove_backend_discount;
CREATE TABLE dccove_backend_discount (
    id                  VARCHAR(36) PRIMARY KEY,
    creator_id          VARCHAR(36),
    updater_id          VARCHAR(36),
    created_time        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time        TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted          BOOLEAN DEFAULT FALSE,
    data_version        VARCHAR(36) NOT NULL DEFAULT 'v1',

    code                VARCHAR(255),
    type                VARCHAR(255),
    amount              DECIMAL(12, 2),
    usage_limit         VARCHAR(255),
    sales_channel       VARCHAR(255),
    start_date          TIMESTAMP(3),
    end_date            TIMESTAMP(3),
    is_used             BOOLEAN DEFAULT FALSE,

    store_id            VARCHAR(36),

    CONSTRAINT unique_store_id_discount_code UNIQUE (store_id, code)
);
CREATE INDEX discount_id_store_id_index ON dccove_backend_discount (id, store_id);

DROP TABLE IF EXISTS dccove_backend_forgot_password_session;
CREATE TABLE dccove_backend_forgot_password_session (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    expiry          TIMESTAMP(3),
    is_used         BOOLEAN,

    operator_id     VARCHAR(36)
);

DROP TABLE IF EXISTS dccove_backend_item;
CREATE TABLE dccove_backend_item (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    name            VARCHAR(255),
    category        VARCHAR(255),
    price           DECIMAL(12, 2),
    currency        VARCHAR(255),
    sales_channel   VARCHAR(255),
    icon            VARCHAR(255),

    store_id        VARCHAR(36)
);
CREATE INDEX item_id_store_id_index ON dccove_backend_item (id, store_id);
CREATE UNIQUE INDEX item_elements_unique_active_index ON dccove_backend_item (store_id, category, LOWER(name)) WHERE is_deleted = FALSE;

DROP TABLE IF EXISTS dccove_backend_operator;
CREATE TABLE dccove_backend_operator (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    first_name      VARCHAR(255),
    last_name       VARCHAR(255),
    email           VARCHAR(255),
    phone           VARCHAR(255),
    role            VARCHAR(255),
    password        VARCHAR(5000),
    locale          VARCHAR(255),

    store_id        VARCHAR(36)
);
CREATE INDEX operator_id_store_id_index ON dccove_backend_operator (id, store_id);
CREATE UNIQUE INDEX operator_email_lower_unique_index ON dccove_backend_operator (LOWER(email));

DROP TABLE IF EXISTS dccove_backend_operator_set_password_session;
CREATE TABLE dccove_backend_operator_set_password_session (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    expiry          TIMESTAMP(3),
    is_used         BOOLEAN,

    operator_id     VARCHAR(36) UNIQUE
);

DROP TABLE IF EXISTS dccove_backend_order_discount;
CREATE TABLE dccove_backend_order_discount (
    id                  VARCHAR(36) PRIMARY KEY,
    creator_id          VARCHAR(36),
    updater_id          VARCHAR(36),
    created_time        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time        TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted          BOOLEAN DEFAULT FALSE,
    data_version        VARCHAR(36) NOT NULL DEFAULT 'v1',

    code                VARCHAR(255),
    type                VARCHAR(255),
    amount              DECIMAL(12, 2),
    usage_limit         VARCHAR(255),
    sales_channel       VARCHAR(255),
    start_date          TIMESTAMP(3),
    end_date            TIMESTAMP(3),
    discount_id         VARCHAR(36),
    discount_total      DECIMAL(12, 2),

    order_id            VARCHAR(36)
);
CREATE INDEX order_discount_id_order_id_index ON dccove_backend_order_discount (id, order_id);

DROP TABLE IF EXISTS dccove_backend_order;
CREATE TABLE dccove_backend_order (
    id                              VARCHAR(36) PRIMARY KEY,
    creator_id                      VARCHAR(36),
    updater_id                      VARCHAR(36),
    created_time                    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time                    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted                      BOOLEAN DEFAULT FALSE,
    data_version                    VARCHAR(36) NOT NULL DEFAULT 'v1',

    order_number                    VARCHAR(255),
    total_price                     DECIMAL(12, 2),
    store_payout                    DECIMAL(12, 2),
    tax                             DECIMAL(12, 2),
    currency                        VARCHAR(255),
    sales_channel                   VARCHAR(255),
    status                          VARCHAR(255),
    transfer_id                     VARCHAR(255),
    transfer_initiated_at           TIMESTAMP(3),
    delivered_to_store              TIMESTAMP(3),
    completed_at_store              TIMESTAMP(3),
    cancelled_by_operator           VARCHAR(255),

    customer_id                     VARCHAR(36),
    store_id                        VARCHAR(36),
    note_from_customer              VARCHAR(500),

    CONSTRAINT unique_store_id_order_number UNIQUE (store_id, order_number)
);
CREATE INDEX order_id_store_id_index ON dccove_backend_order (id, store_id);

DROP TABLE IF EXISTS dccove_backend_order_item;
CREATE TABLE dccove_backend_order_item (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    name            VARCHAR(255),
    category        VARCHAR(255),
    price           DECIMAL(12, 2),
    currency        VARCHAR(255),
    sales_channel   VARCHAR(255),
    icon            VARCHAR(255),

    item_id         VARCHAR(36),
    quantity        BIGINT,

    order_id        VARCHAR(36)
);
CREATE INDEX order_item_id_order_id_index ON dccove_backend_order_item (id, order_id);

DROP TABLE IF EXISTS dccove_backend_order_note;
CREATE TABLE dccove_backend_order_note (
    id                    VARCHAR(36) PRIMARY KEY,
    creator_id            VARCHAR(36),
    updater_id            VARCHAR(36),
    created_time          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time          TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted            BOOLEAN DEFAULT FALSE,
    data_version          VARCHAR(36) NOT NULL DEFAULT 'v1',

    note                  VARCHAR(500) NOT NULL,
    operator_first_name   VARCHAR(255),
    operator_last_name    VARCHAR(255),

    order_id              VARCHAR(36)
);
CREATE INDEX order_note_id_order_id_index ON dccove_backend_order_note (id, order_id);
CREATE INDEX order_note_order_id_created_time_index ON dccove_backend_order_note (order_id, created_time);

DROP TABLE IF EXISTS dccove_backend_payment;
CREATE TABLE dccove_backend_payment (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    provider_name   VARCHAR(255),
    payment_id      VARCHAR(255),
    amount          DECIMAL(12, 2),
    status          VARCHAR(255),
    payment_reason  VARCHAR(255),

    order_id        VARCHAR(36)
);

CREATE INDEX payment_id_index ON dccove_backend_payment (payment_id);
CREATE INDEX payment_primary_id_order_id_index ON dccove_backend_payment (id, order_id);

DROP TABLE IF EXISTS dccove_backend_review;
CREATE TABLE dccove_backend_review (
    id                  VARCHAR(36) PRIMARY KEY,
    creator_id          VARCHAR(36),
    updater_id          VARCHAR(36),
    created_time        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time        TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted          BOOLEAN DEFAULT FALSE,
    data_version        VARCHAR(36) NOT NULL DEFAULT 'v1',

    expiry              TIMESTAMP(3),
    review_session_id   VARCHAR(255) UNIQUE,
    rating              INTEGER,
    comment             VARCHAR(500),

    order_id            VARCHAR(36) UNIQUE,
    store_id            VARCHAR(36)
);
CREATE INDEX review_id_store_id_index ON dccove_backend_review (id, store_id);

DROP TABLE IF EXISTS dccove_backend_session;
CREATE TABLE dccove_backend_session (
    id              VARCHAR(36) PRIMARY KEY,
    creator_id      VARCHAR(36),
    updater_id      VARCHAR(36),
    created_time    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted      BOOLEAN DEFAULT FALSE,
    data_version    VARCHAR(36) NOT NULL DEFAULT 'v1',

    expiry          TIMESTAMP(3),

    operator_id     VARCHAR(36)
);

DROP TABLE IF EXISTS dccove_backend_store;
CREATE TABLE dccove_backend_store (
    id                              VARCHAR(36) PRIMARY KEY,
    creator_id                      VARCHAR(36),
    updater_id                      VARCHAR(36),
    created_time                    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time                    TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted                      BOOLEAN DEFAULT FALSE,
    data_version                    VARCHAR(36) NOT NULL DEFAULT 'v1',

    name                            VARCHAR(255),
    description                     VARCHAR(1000),
    dccove_store_name               VARCHAR(255),
    unit                            VARCHAR(255),
    buzzer                          VARCHAR(255),
    street_address                  VARCHAR(255),
    city                            VARCHAR(255),
    state                           VARCHAR(255),
    country                         VARCHAR(255),
    postal_code                     VARCHAR(255),
    phone                           VARCHAR(255),
    email                           VARCHAR(255),
    time_zone                       VARCHAR(255),
    currency                        VARCHAR(255),
    locale                          VARCHAR(255),
    is_accepting_order              BOOLEAN,
    is_verified                     BOOLEAN DEFAULT FALSE,
    is_onboarding_completed         BOOLEAN DEFAULT FALSE,
    stripe_connected_account_id     VARCHAR(255),
    theme_id                        VARCHAR(255),
    theme_primary_color             VARCHAR(255),
    theme_font_family               VARCHAR(255),
    tax_rate                        DECIMAL(5, 2),

    CONSTRAINT unique_index_dccove_store_name UNIQUE (dccove_store_name)
);

DROP TABLE IF EXISTS dccove_backend_store_order_counter;
CREATE TABLE dccove_backend_store_order_counter (
    id                  VARCHAR(36) PRIMARY KEY,
    creator_id          VARCHAR(36),
    updater_id          VARCHAR(36),
    created_time        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time        TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted          BOOLEAN DEFAULT FALSE,
    data_version        VARCHAR(36) NOT NULL DEFAULT 'v1',

    next_order_number   BIGINT DEFAULT 1000,

    store_id            VARCHAR(36) UNIQUE
);

DROP TABLE IF EXISTS dccove_backend_store_registration_session;
CREATE TABLE dccove_backend_store_registration_session (
    id                          VARCHAR(36) PRIMARY KEY,
    creator_id                  VARCHAR(36),
    updater_id                  VARCHAR(36),
    created_time                TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time                TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted                  BOOLEAN DEFAULT FALSE,
    data_version                VARCHAR(36) NOT NULL DEFAULT 'v1',

    expiry                      TIMESTAMP(3),

    locale                      VARCHAR(255),
    store_name                  VARCHAR(255),
    email                       VARCHAR(255),
    verification_code           VARCHAR(255),
    attempt_count               BIGINT,
    is_verification_passed      BOOLEAN,
    is_registration_completed   BOOLEAN,

    unit                        VARCHAR(255),
    buzzer                      VARCHAR(255),
    street_address              VARCHAR(255),
    city                        VARCHAR(255),
    state                       VARCHAR(255),
    country                     VARCHAR(255),
    postal_code                 VARCHAR(255)
);

DROP TABLE IF EXISTS dccove_backend_website_visit;
CREATE TABLE dccove_backend_website_visit (
    id                  VARCHAR(36) PRIMARY KEY,
    creator_id          VARCHAR(36),
    updater_id          VARCHAR(36),
    created_time        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_time        TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    is_deleted          BOOLEAN DEFAULT FALSE,
    data_version        VARCHAR(36) NOT NULL DEFAULT 'v1',

    visitor_ip_address  VARCHAR(255),
    store_id            VARCHAR(36)
);

CREATE INDEX store_id_visitor_ip_address_created_time_index ON dccove_backend_website_visit (store_id, visitor_ip_address, created_time);