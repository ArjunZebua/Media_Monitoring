import { describe, it, expect, afterAll } from "vitest";
import { pool } from "../db";
import { bulkIngest } from "../services/mention.service";

describe("Mention Service", () => {
  const testExternalId = "test-idempotent-001";

  afterAll(async () => {
    await pool.query(
      `
      DELETE FROM mentions
      WHERE external_id = $1
      `,
      [testExternalId]
    );

    await pool.end();
  });

  it("should not create duplicate rows when ingested twice", async () => {
    const mention = {
      external_id: testExternalId,
      source: "The Star",
      title: "Idempotency Test",
      content: "This is an idempotency test",
      url: "https://example.com/idempotency-test",
      author: "Test Author",
      published_at: "2026-08-15T09:00:00Z",
      engagement: "100",
    };

    await bulkIngest([mention]);

    await bulkIngest([mention]);

    const result = await pool.query(
      `
      SELECT COUNT(*)::int AS count
      FROM mentions
      WHERE external_id = $1
      `,
      [testExternalId]
    );

    expect(result.rows[0].count).toBe(1);
  });
});