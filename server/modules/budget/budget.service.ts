import mongoose from "mongoose";

import { ApiError } from "../../utils/api-error";
import { TransactionModel } from "../transaction/transaction.model";
import { BudgetPeriod } from "./budget.constants";
import { BudgetDocument, BudgetModel } from "./budget.model";
import { GetBudgetQueryInput, UpdateBudgetInput } from "./budget.schemas";

export interface BudgetSummaryResponse {
  budgetId: string;
  userId: string;
  period: BudgetPeriod;
  month: string;
  monthlyLimit: number;
  spent: number;
  remaining: number;
  usedPercent: number;
  isOverBudget: boolean;
  currency: string;
  alertThresholdPercent: number;
  createdAt: string;
  updatedAt: string;
}

type MonthRange = {
  month: string;
  from: Date;
  to: Date;
};

const assertValidObjectId = (value: string, fieldName: string): void => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `${fieldName} is invalid`);
  }
};

const toMonthRange = (month?: string): MonthRange => {
  if (month) {
    const [yearPart, monthPart] = month.split("-");
    const year = Number(yearPart);
    const monthIndex = Number(monthPart) - 1;

    return {
      month,
      from: new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0)),
      to: new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0, 0)),
    };
  }

  const now = new Date();
  const year = now.getUTCFullYear();
  const monthIndex = now.getUTCMonth();
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;

  return {
    month: monthKey,
    from: new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0)),
    to: new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0, 0)),
  };
};

const getOrCreateBudget = async (userId: string): Promise<BudgetDocument> => {
  const budget = await BudgetModel.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true, runValidators: true },
  );

  if (!budget) {
    throw new ApiError(500, "Failed to load budget");
  }

  return budget;
};

const getMonthlyExpenseTotal = async (userId: string, monthRange: MonthRange): Promise<number> => {
  const results = await TransactionModel.aggregate<{ total: number }>([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type: "expense",
        occurredAt: {
          $gte: monthRange.from,
          $lt: monthRange.to,
        },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);

  return Number((results[0]?.total ?? 0).toFixed(2));
};

const toBudgetSummaryResponse = async (
  userId: string,
  budget: BudgetDocument,
  month?: string,
): Promise<BudgetSummaryResponse> => {
  const monthRange = toMonthRange(month);
  const spent = await getMonthlyExpenseTotal(userId, monthRange);
  const remaining = Number((budget.monthlyLimit - spent).toFixed(2));
  const usedPercent =
    budget.monthlyLimit > 0
      ? Number(((spent / budget.monthlyLimit) * 100).toFixed(2))
      : 0;

  return {
    budgetId: budget._id.toString(),
    userId,
    period: budget.period as BudgetPeriod,
    month: monthRange.month,
    monthlyLimit: budget.monthlyLimit,
    spent,
    remaining,
    usedPercent,
    isOverBudget: budget.monthlyLimit > 0 && spent > budget.monthlyLimit,
    currency: budget.currency,
    alertThresholdPercent: budget.alertThresholdPercent,
    createdAt: budget.createdAt.toISOString(),
    updatedAt: budget.updatedAt.toISOString(),
  };
};

export const getBudgetSummary = async (
  userId: string,
  query: GetBudgetQueryInput,
): Promise<BudgetSummaryResponse> => {
  assertValidObjectId(userId, "User id");

  const budget = await getOrCreateBudget(userId);
  return toBudgetSummaryResponse(userId, budget, query.month);
};

export const updateBudget = async (
  userId: string,
  payload: UpdateBudgetInput,
  query: GetBudgetQueryInput,
): Promise<BudgetSummaryResponse> => {
  assertValidObjectId(userId, "User id");

  const updateData: {
    monthlyLimit?: number;
    currency?: string;
    alertThresholdPercent?: number;
    period?: BudgetPeriod;
  } = {};

  if (payload.monthlyLimit !== undefined) {
    updateData.monthlyLimit = payload.monthlyLimit;
  }

  if (payload.currency !== undefined) {
    updateData.currency = payload.currency;
  }

  if (payload.alertThresholdPercent !== undefined) {
    updateData.alertThresholdPercent = payload.alertThresholdPercent;
  }

  if (payload.period !== undefined) {
    updateData.period = payload.period;
  }

  const budget = await BudgetModel.findOneAndUpdate(
    { userId },
    {
      $set: updateData,
      $setOnInsert: { userId },
    },
    { new: true, upsert: true, runValidators: true },
  );

  if (!budget) {
    throw new ApiError(500, "Failed to update budget");
  }

  return toBudgetSummaryResponse(userId, budget, query.month);
};