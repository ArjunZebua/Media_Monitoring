import { PoolClient } from "pg";
import { pool } from "../db";
import { NormalizedMention } from "../types/mention";

// ======================================================
// UPSERT MENTION
// ======================================================

export async function upsertMention(
  client: PoolClient,
  mention: NormalizedMention
): Promise<void> {
  // ----------------------------------------------------
  // 1. Duplicate berdasarkan normalized URL
  // ----------------------------------------------------
  //
  // Jika URL yang sudah dinormalisasi sudah ada,
  // anggap sebagai mention yang sama.
  //

  if (mention.normalizedUrl) {
    const existingByUrl = await client.query(
      `
        SELECT id
        FROM mentions
        WHERE normalized_url = $1
        LIMIT 1
      `,
      [mention.normalizedUrl]
    );

    if (existingByUrl.rowCount && existingByUrl.rowCount > 0) {
      return;
    }
  }

  // ----------------------------------------------------
  // 2. Upsert berdasarkan external_id + source_normalized
  // ----------------------------------------------------

  try {
    await client.query(
      `
        INSERT INTO mentions (
          external_id,
          source,
          source_normalized,
          title,
          content,
          url,
          normalized_url,
          author,
          published_at,
          engagement
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9,
          $10
        )

        ON CONFLICT (
          external_id,
          source_normalized
        )

        DO UPDATE SET
          source = EXCLUDED.source,
          title = EXCLUDED.title,
          content = EXCLUDED.content,
          url = EXCLUDED.url,
          normalized_url = EXCLUDED.normalized_url,
          author = EXCLUDED.author,
          published_at = EXCLUDED.published_at,
          engagement = EXCLUDED.engagement,
          updated_at = NOW()
      `,
      [
        mention.externalId,
        mention.source,
        mention.sourceNormalized,
        mention.title,
        mention.content,
        mention.url,
        mention.normalizedUrl,
        mention.author,
        mention.publishedAt,
        mention.engagement,
      ]
    );
  } catch (error: any) {
    // --------------------------------------------------
    // 3. Handle duplicate normalized URL
    // --------------------------------------------------
    //
    // Database memiliki unique constraint pada
    // normalized_url. Jika terjadi conflict karena
    // normalized_url, anggap sebagai duplicate.
    //

    if (
      error?.code === "23505" &&
      error?.constraint === "uq_mentions_normalized_url"
    ) {
      return;
    }

    throw error;
  }
}

// ======================================================
// SEARCH PARAMS
// ======================================================

export interface SearchMentionsParams {
  q?: string;
  source?: string;
  from?: Date;
  to?: Date;
  page: number;
  limit: number;
}

// ======================================================
// SEARCH MENTIONS
// ======================================================

export async function searchMentions(
  params: SearchMentionsParams
) {
  const {
    q,
    source,
    from,
    to,
    page,
    limit,
  } = params;

  const offset = (page - 1) * limit;

  const values: unknown[] = [];
  const conditions: string[] = [];

  // ----------------------------------------------------
  // KEYWORD SEARCH
  // ----------------------------------------------------

  if (q) {
    values.push(`%${q}%`);

    const param = values.length;

    conditions.push(`
      (
        title ILIKE $${param}
        OR content ILIKE $${param}
      )
    `);
  }

  // ----------------------------------------------------
  // SOURCE FILTER
  // ----------------------------------------------------

  if (source) {
    values.push(source);

    const param = values.length;

    conditions.push(
      `source_normalized = $${param}`
    );
  }

  // ----------------------------------------------------
  // FROM DATE
  // ----------------------------------------------------

  if (from) {
    values.push(from);

    const param = values.length;

    conditions.push(
      `published_at >= $${param}`
    );
  }

  // ----------------------------------------------------
  // TO DATE
  // ----------------------------------------------------

  if (to) {
    values.push(to);

    const param = values.length;

    conditions.push(
      `published_at < $${param}`
    );
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  // ----------------------------------------------------
  // DATA
  // ----------------------------------------------------

  const dataValues = [...values];

  dataValues.push(limit);
  const limitParam = dataValues.length;

  dataValues.push(offset);
  const offsetParam = dataValues.length;

  const dataResult = await pool.query(
    `
      SELECT
        id,
        external_id,
        source,
        source_normalized,
        title,
        content,
        url,
        normalized_url,
        author,
        published_at,
        engagement,
        created_at,
        updated_at
      FROM mentions
      ${whereClause}
      ORDER BY
        published_at DESC NULLS LAST,
        id DESC
      LIMIT $${limitParam}
      OFFSET $${offsetParam}
    `,
    dataValues
  );

  // ----------------------------------------------------
  // TOTAL
  // ----------------------------------------------------

  const countResult = await pool.query(
    `
      SELECT
        COUNT(*)::int AS total
      FROM mentions
      ${whereClause}
    `,
    values
  );

  return {
    data: dataResult.rows,
    total: countResult.rows[0].total,
  };
}

// ======================================================
// STATS BY SOURCE
// ======================================================

export async function getStatsBySource() {
  const result = await pool.query(
    `
      SELECT
        source_normalized AS source,
        COUNT(*)::int AS count
      FROM mentions
      GROUP BY source_normalized
      ORDER BY count DESC, source ASC
    `
  );

  return result.rows;
}

// ======================================================
// STATS BY DAY
// ======================================================

export async function getStatsByDay() {
  const result = await pool.query(
    `
      SELECT
        DATE(published_at) AS day,
        COUNT(*)::int AS count
      FROM mentions
      WHERE published_at IS NOT NULL
      GROUP BY DATE(published_at)
      ORDER BY day ASC
    `
  );

  return result.rows;
}