import { Router } from 'express';
import {
  codeReviewRequestSchema,
  prAnalysisRequestSchema,
} from '../schemas/review.schemas.js';
import { analyzeCode, analyzePullRequest } from '../services/review.service.js';
import type { ApiSuccessResponse, CodeReviewResult, PrAnalysisResult } from '../types/review.types.js';

const router = Router();

router.post('/code', async (req, res, next) => {
  try {
    const { code, language } = codeReviewRequestSchema.parse(req.body);
    const { result, meta } = await analyzeCode(code, language);

    const body: ApiSuccessResponse<CodeReviewResult> = {
      success: true,
      data: result,
      meta,
    };

    res.json(body);
  } catch (err) {
    next(err);
  }
});

router.post('/pr', async (req, res, next) => {
  try {
    const { prUrl } = prAnalysisRequestSchema.parse(req.body);
    const { result, meta } = await analyzePullRequest(prUrl);

    const body: ApiSuccessResponse<PrAnalysisResult> = {
      success: true,
      data: result,
      meta,
    };

    res.json(body);
  } catch (err) {
    next(err);
  }
});

export default router;
