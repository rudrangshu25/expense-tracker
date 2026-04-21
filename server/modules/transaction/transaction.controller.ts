import { RequestHandler } from "express";

import { ApiError } from "../../utils/api-error";
import { asyncHandler } from "../../utils/async-handler";
import {
  createTransaction,
  deleteTransaction,
  getTransactionById,
  listTransactions,
  updateTransaction,
} from "./transaction.service";
import { listTransactionsQuerySchema } from "./transaction.schemas";

const getAuthorizedUserId = (userId?: string): string => {
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  return userId;
};

const getTransactionIdParam = (value: string | string[] | undefined): string => {
  if (!value) {
    throw new ApiError(400, "Transaction id is required");
  }

  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value;
};

export const createTransactionController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const transaction = await createTransaction(userId, req.body);

  res.status(201).json({ transaction });
});

export const listTransactionsController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const parsedQuery = listTransactionsQuerySchema.safeParse(req.query);

  if (!parsedQuery.success) {
    throw new ApiError(400, "Validation failed", parsedQuery.error.flatten());
  }

  const response = await listTransactions(userId, parsedQuery.data);
  res.status(200).json(response);
});

export const getTransactionByIdController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const transactionId = getTransactionIdParam(req.params.transactionId);
  const transaction = await getTransactionById(userId, transactionId);

  res.status(200).json({ transaction });
});

export const updateTransactionController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const transactionId = getTransactionIdParam(req.params.transactionId);
  const transaction = await updateTransaction(userId, transactionId, req.body);

  res.status(200).json({ transaction });
});

export const deleteTransactionController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const transactionId = getTransactionIdParam(req.params.transactionId);
  const result = await deleteTransaction(userId, transactionId);

  res.status(200).json(result);
});