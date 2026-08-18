import {
  normalizeContent,
  normalizeEngagement,
  normalizeSource,
  normalizeTitle,
  normalizeUrl,
} from "../utils/normalize";

import { pool } from "../db";

import {
  upsertMention,
  searchMentions,
  getStatsBySource,
  getStatsByDay,
} from "../repositories/mention.repository";

import { normalizePublishedAt } from "../utils/date";

import {
  BulkMentionInput,
  NormalizedMention,
} from "../types/mention";

// ======================================================
// NORMALIZATION
// ======================================================

export function normalizeMention(
  mention: BulkMentionInput
): NormalizedMention {
  return {
    externalId: mention.external_id.trim(),

    source: mention.source.trim(),

    sourceNormalized: normalizeSource(
      mention.source
    ),

    title: normalizeTitle(
      mention.title
    ),

    content: normalizeContent(
      mention.content
    ),

    url: mention.url?.trim() || null,

    normalizedUrl: normalizeUrl(
      mention.url
    ),

    author: mention.author?.trim() || null,

    publishedAt: normalizePublishedAt(
      mention.published_at
    ),

    engagement: normalizeEngagement(
      mention.engagement
    ),
  };
}

// ======================================================
// BULK INGEST
// ======================================================

export async function bulkIngest(
  mentions: BulkMentionInput[]
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const mention of mentions) {
      const normalized =
        normalizeMention(mention);

      await upsertMention(
        client,
        normalized
      );
    }

    await client.query("COMMIT");

    return {
      processed: mentions.length,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// ======================================================
// SEARCH
// ======================================================

export interface SearchMentionsInput {
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export async function searchMentionsService(
  input: SearchMentionsInput
) {
  const page = Math.max(
    1,
    input.page ?? 1
  );

  const limit = Math.min(
    100,
    Math.max(
      1,
      input.limit ?? 20
    )
  );

  // ----------------------------------------------------
  // SOURCE
  // ----------------------------------------------------

  const source = input.source
    ? normalizeSource(input.source)
    : undefined;

  // ----------------------------------------------------
  // FROM
  // ----------------------------------------------------

  let from: Date | undefined;

  if (input.from) {
    from = new Date(
      `${input.from}T00:00:00.000Z`
    );

    if (Number.isNaN(from.getTime())) {
      throw new Error(
        "Invalid from date. Use YYYY-MM-DD"
      );
    }
  }

  // ----------------------------------------------------
  // TO
  // ----------------------------------------------------

  let to: Date | undefined;

  if (input.to) {
    to = new Date(
      `${input.to}T00:00:00.000Z`
    );

    if (Number.isNaN(to.getTime())) {
      throw new Error(
        "Invalid to date. Use YYYY-MM-DD"
      );
    }

    // Inclusive end date.
    // Example:
    // to=2026-08-15
    //
    // becomes:
    // < 2026-08-16 00:00:00
    to.setUTCDate(
      to.getUTCDate() + 1
    );
  }

  return searchMentions({
    q:
      input.q?.trim() ||
      undefined,

    source,

    from,

    to,

    page,

    limit,
  });
}

// ======================================================
// STATS
// ======================================================

export type StatsGroupBy =
  | "source"
  | "day";

export async function getMentionStatsService(
  groupBy: StatsGroupBy
) {
  if (groupBy === "source") {
    return getStatsBySource();
  }

  if (groupBy === "day") {
    return getStatsByDay();
  }

  throw new Error(
    "group_by must be either source or day"
  );
}