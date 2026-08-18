import { Request, Response } from "express";
import { ZodError } from "zod";

import { bulkMentionSchema } from "../validators/mention.validator";

import {
  bulkIngest,
  searchMentionsService,
  getMentionStatsService,
} from "../services/mention.service";

// ======================================================
// BULK INGEST
// POST /internal/mentions/bulk
// ======================================================

export async function bulkIngestController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const parsed =
      bulkMentionSchema.parse(req.body);

    const result =
      await bulkIngest(parsed);

    res.status(200).json({
      message:
        "Mentions ingested successfully",

      processed:
        result.processed,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        message:
          "Invalid request body",

        errors:
          error.issues,
      });

      return;
    }

    console.error(error);

    res.status(500).json({
      message:
        "Internal server error",
    });
  }
}

// ======================================================
// SEARCH
// GET /mentions
// ======================================================

export async function searchMentionsController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const page =
      req.query.page !== undefined
        ? Number(req.query.page)
        : undefined;

    const limit =
      req.query.limit !== undefined
        ? Number(req.query.limit)
        : undefined;

    // ----------------------------------------------------
    // PAGE VALIDATION
    // ----------------------------------------------------

    if (
      page !== undefined &&
      (!Number.isInteger(page) ||
        page < 1)
    ) {
      res.status(400).json({
        message:
          "page must be a positive integer",
      });

      return;
    }

    // ----------------------------------------------------
    // LIMIT VALIDATION
    // ----------------------------------------------------

    if (
      limit !== undefined &&
      (!Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100)
    ) {
      res.status(400).json({
        message:
          "limit must be an integer between 1 and 100",
      });

      return;
    }

    // ----------------------------------------------------
    // SEARCH
    // ----------------------------------------------------

    const result =
      await searchMentionsService({
        q:
          typeof req.query.q === "string"
            ? req.query.q
            : undefined,

        source:
          typeof req.query.source === "string"
            ? req.query.source
            : undefined,

        from:
          typeof req.query.from === "string"
            ? req.query.from
            : undefined,

        to:
          typeof req.query.to === "string"
            ? req.query.to
            : undefined,

        page,
        limit,
      });

    const currentPage =
      page ?? 1;

    const currentLimit =
      limit ?? 20;

    res.status(200).json({
      data: result.data,

      pagination: {
        page: currentPage,

        limit: currentLimit,

        total: result.total,

        totalPages:
          Math.ceil(
            result.total /
              currentLimit
          ),
      },
    });
  } catch (error) {
    console.error(error);

    res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Invalid search parameters",
    });
  }
}

// ======================================================
// STATS
// GET /mentions/stats
// ======================================================

export async function mentionStatsController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const groupBy =
      typeof req.query.group_by === "string"
        ? req.query.group_by
        : undefined;

    // ----------------------------------------------------
    // VALIDATION
    // ----------------------------------------------------

    if (
      groupBy !== "source" &&
      groupBy !== "day"
    ) {
      res.status(400).json({
        message:
          "group_by must be either source or day",
      });

      return;
    }

    // ----------------------------------------------------
    // GET STATS
    // ----------------------------------------------------

    const data =
      await getMentionStatsService(
        groupBy
      );

    res.status(200).json({
      group_by: groupBy,
      data,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Internal server error",
    });
  }
}