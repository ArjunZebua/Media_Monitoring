import { Router } from "express";

import {
  bulkIngestController,
  searchMentionsController,
  mentionStatsController,
} from "../controllers/mention.controller";

const router = Router();

// ======================================================
// BULK INGEST
// POST /internal/mentions/bulk
// ======================================================

router.post(
  "/internal/mentions/bulk",
  bulkIngestController
);

// ======================================================
// SEARCH
// GET /mentions
// ======================================================

router.get(
  "/mentions",
  searchMentionsController
);

// ======================================================
// STATS
// GET /mentions/stats
// ======================================================

router.get(
  "/mentions/stats",
  mentionStatsController
);

export default router;