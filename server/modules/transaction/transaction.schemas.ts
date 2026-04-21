import { z } from "zod";

import { transactionCategoryKeys, transactionTypes } from "./transaction.constants";

const isoDateStringSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Please provide a valid ISO date");

export const createTransactionSchema = z.object({
  type: z.enum(transactionTypes),
  amount: z.coerce.number().finite().positive("Amount must be greater than 0"),
  currency: z
    .string()
    .trim()
    .length(3, "Currency must be a 3-letter code")
    .transform((value) => value.toUpperCase())
    .optional(),
  categoryKey: z.enum(transactionCategoryKeys),
  title: z.string().trim().min(1, "Title is required").max(120),
  description: z.string().trim().min(1, "Description cannot be empty").max(280).optional(),
  occurredAt: isoDateStringSchema.optional(),
});

export const updateTransactionSchema = z
  .object({
    type: z.enum(transactionTypes).optional(),
    amount: z.coerce.number().finite().positive("Amount must be greater than 0").optional(),
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter code")
      .transform((value) => value.toUpperCase())
      .optional(),
    categoryKey: z.enum(transactionCategoryKeys).optional(),
    title: z.string().trim().min(1, "Title cannot be empty").max(120).optional(),
    description: z.string().trim().min(1, "Description cannot be empty").max(280).optional(),
    occurredAt: isoDateStringSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required to update a transaction",
  });

export const listTransactionsQuerySchema = z
  .object({
    type: z.enum(transactionTypes).optional(),
    categoryKey: z.enum(transactionCategoryKeys).optional(),
    from: isoDateStringSchema.optional(),
    to: isoDateStringSchema.optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(200).optional(),
  })
  .refine(
    (value) => {
      if (!value.from || !value.to) {
        return true;
      }

      return new Date(value.from).getTime() <= new Date(value.to).getTime();
    },
    {
      message: "`from` date cannot be greater than `to` date",
      path: ["from"],
    },
  );

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsQueryInput = z.infer<typeof listTransactionsQuerySchema>;