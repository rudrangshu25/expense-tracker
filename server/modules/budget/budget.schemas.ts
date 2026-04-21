import { z } from "zod";

import { budgetPeriods } from "./budget.constants";

const monthKeyRegex = /^\d{4}-(0[1-9]|1[0-2])$/;

export const getBudgetQuerySchema = z.object({
  month: z
    .string()
    .trim()
    .regex(monthKeyRegex, "Month must be in YYYY-MM format")
    .optional(),
});

export const updateBudgetSchema = z
  .object({
    monthlyLimit: z.coerce.number().finite().nonnegative("Monthly limit cannot be negative").optional(),
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter code")
      .transform((value) => value.toUpperCase())
      .optional(),
    alertThresholdPercent: z.coerce.number().int().min(1).max(100).optional(),
    period: z.enum(budgetPeriods).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required to update budget",
  });

export type GetBudgetQueryInput = z.infer<typeof getBudgetQuerySchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;