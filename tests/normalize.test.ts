import { describe, it, expect } from "vitest";
import { normalizeMention } from "../services/mention.service";

describe("normalizeMention", () => {
  it("should normalize source name", () => {
    const result = normalizeMention({
      external_id: "test-001",
      source: "The Star",
      title: "Test Article",
      content: "Test content",
      url: "https://example.com/test",
      author: "Test Author",
      published_at: "2026-08-15T09:00:00Z",
      engagement: "1,204",
    });

    expect(result.sourceNormalized).toBe("thestar");
  });

  it("should remove HTML from content", () => {
    const result = normalizeMention({
      external_id: "test-002",
      source: "The Star",
      title: "<h1>Test Article</h1>",
      content: "<p>Hello <strong>World</strong></p>",
      url: "https://example.com/test",
      author: "Test Author",
      published_at: "2026-08-15T09:00:00Z",
      engagement: "100",
    });

    expect(result.content).not.toContain("<p>");
    expect(result.content).not.toContain("<strong>");
  });

  it("should convert engagement string to number", () => {
    const result = normalizeMention({
      external_id: "test-003",
      source: "Twitter",
      title: null,
      content: "Test content",
      url: "https://twitter.com/test",
      author: "@test",
      published_at: "2026-08-15T09:00:00Z",
      engagement: "1,204",
    });

    expect(result.engagement).toBe(1204);
  });

  it("should handle missing published date", () => {
    const result = normalizeMention({
      external_id: "test-004",
      source: "Facebook",
      title: null,
      content: "Test content",
      url: "https://facebook.com/test",
      author: "Test",
      published_at: null,
      engagement: "100",
    });

    expect(result.publishedAt).toBeNull();
  });
});