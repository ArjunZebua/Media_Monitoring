CREATE TABLE mentions (
    id BIGSERIAL PRIMARY KEY,

    external_id VARCHAR(255) NOT NULL,
    source VARCHAR(255) NOT NULL,
    source_normalized VARCHAR(255) NOT NULL,

    title TEXT,
    content TEXT NOT NULL,

    url TEXT,
    normalized_url TEXT,

    author VARCHAR(255),

    published_at TIMESTAMPTZ,

    engagement INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_mentions_external_source
        UNIQUE (external_id, source_normalized)
);

CREATE UNIQUE INDEX uq_mentions_normalized_url
    ON mentions(normalized_url)
    WHERE normalized_url IS NOT NULL;

CREATE INDEX idx_mentions_source_normalized
    ON mentions(source_normalized);

CREATE INDEX idx_mentions_published_at
    ON mentions(published_at);

CREATE INDEX idx_mentions_external_id
    ON mentions(external_id);