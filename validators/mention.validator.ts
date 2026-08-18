import { z } from "zod";

export const bulkMentionSchema = z.array(
  z.object({
    external_id: z.string().min(1),
    source: z.string().min(1),
    title: z.string().nullable(),
    content: z.string(),
    url: z.string().nullable(),
    author: z.string().nullable(),
    published_at: z.union([
      z.string(),
      z.number(),
      z.null(),
    ]),
    engagement: z.union([
      z.number(),
      z.string(),
      z.null(),
    ]),
  })
);

export type BulkMentionRequest = z.infer<
  typeof bulkMentionSchema
>;