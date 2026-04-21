export type BudgetPeriod = 'monthly';

export type BudgetSummaryDto = {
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
};

export type GetBudgetResponseDto = {
  budget: BudgetSummaryDto;
};

export type UpdateBudgetRequestDto = {
  monthlyLimit?: number;
  currency?: string;
  alertThresholdPercent?: number;
  period?: BudgetPeriod;
};