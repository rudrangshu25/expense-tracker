export const budgetPeriods = ["monthly"] as const;

export type BudgetPeriod = (typeof budgetPeriods)[number];

export const DEFAULT_BUDGET_CURRENCY = "INR";
export const DEFAULT_ALERT_THRESHOLD_PERCENT = 80;