export const transactionTypes = ["income", "expense"] as const;

export type TransactionType = (typeof transactionTypes)[number];

export const transactionCategoryKeys = [
  "food",
  "transport",
  "shopping",
  "housing",
  "utilities",
  "health",
  "entertainment",
  "other",
] as const;

export type TransactionCategoryKey = (typeof transactionCategoryKeys)[number];