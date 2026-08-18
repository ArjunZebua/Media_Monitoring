export interface BulkMentionInput {
  external_id: string;
  source: string;
  title: string | null;
  content: string;
  url: string | null;
  author: string | null;
  published_at: string | number | null;
  engagement: number | string | null;
}

export interface NormalizedMention {
  externalId: string;

  source: string;
  sourceNormalized: string;

  title: string | null;
  content: string;

  url: string | null;
  normalizedUrl: string | null;

  author: string | null;

  publishedAt: Date | null;

  engagement: number;
}