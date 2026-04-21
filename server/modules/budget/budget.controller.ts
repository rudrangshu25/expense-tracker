import { RequestHandler } from "express";

import { ApiError } from "../../utils/api-error";
import { asyncHandler } from "../../utils/async-handler";
import { getBudgetQuerySchema } from "./budget.schemas";
import { getBudgetSummary, updateBudget } from "./budget.service";

const getAuthorizedUserId = (userId?: string): string => {
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  return userId;
};

const parseBudgetQuery = (query: unknown) => {
  const parsed = getBudgetQuerySchema.safeParse(query);

  if (!parsed.success) {
    throw new ApiError(400, "Validation failed", parsed.error.flatten());
  }

  return parsed.data;
};

export const getBudgetController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const query = parseBudgetQuery(req.query);
  const budget = await getBudgetSummary(userId, query);

  res.status(200).json({ budget });
});

export const updateBudgetController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const query = parseBudgetQuery(req.query);
  const budget = await updateBudget(userId, req.body, query);

  res.status(200).json({ budget });
});