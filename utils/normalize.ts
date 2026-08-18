import sanitizeHtml from "sanitize-html";

export function normalizeSource(
  source: string
): string {
  return source
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

export function normalizeUrl(
  value?: string | null
): string | null {
  if (!value) return null;

  const trimmed =
    value.trim();

  if (!trimmed) return null;

  try {
    const url =
      new URL(trimmed);

    url.protocol =
      url.protocol.toLowerCase();

    url.hostname =
      url.hostname.toLowerCase();

    url.pathname =
      url.pathname.replace(
        /\/+$/,
        ""
      );

    return url.toString();
  } catch {
    return trimmed
      .toLowerCase()
      .replace(/\/+$/, "");
  }
}

export function normalizeEngagement(
  engagement:
    | number
    | string
    | null
    | undefined
): number {
  if (
    engagement === null ||
    engagement === undefined
  ) {
    return 0;
  }

  if (
    typeof engagement ===
    "number"
  ) {
    return Number.isFinite(
      engagement
    )
      ? Math.max(
          0,
          Math.trunc(
            engagement
          )
        )
      : 0;
  }

  const cleaned =
    engagement
      .replace(/,/g, "")
      .trim();

  if (!cleaned) {
    return 0;
  }

  const value =
    Number(cleaned);

  return Number.isFinite(value)
    ? Math.max(
        0,
        Math.trunc(value)
      )
    : 0;
}

export function normalizeTitle(
  title:
    | string
    | null
    | undefined
): string | null {
  if (
    title === null ||
    title === undefined
  ) {
    return null;
  }

  const cleaned =
    sanitizeHtml(title, {
      allowedTags: [],
      allowedAttributes: {},
    })
      .replace(/\s+/g, " ")
      .trim();

  return cleaned === ""
    ? null
    : cleaned;
}

export function normalizeContent(
  content: string
): string {
  return sanitizeHtml(
    content,
    {
      allowedTags: [],
      allowedAttributes: {},
    }
  )
    .replace(/\s+/g, " ")
    .trim();
}