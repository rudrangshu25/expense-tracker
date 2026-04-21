import mongoose from "mongoose";

import { ApiError } from "../../utils/api-error";
import { TransactionCategoryKey, TransactionType } from "./transaction.constants";
import { TransactionDocument, TransactionModel } from "./transaction.model";
import {
  CreateTransactionInput,
  ListTransactionsQueryInput,
  UpdateTransactionInput,
} from "./transaction.schemas";

export interface TransactionResponse {
  transactionId: string;
  userId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  categoryKey: TransactionCategoryKey;
  title: string;
  description: string | null;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListTransactionsResponse {
  items: TransactionResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

const assertValidObjectId = (value: string, fieldName: string): void => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `${fieldName} is invalid`);
  }
};

const toTransactionResponse = (transaction: TransactionDocument): TransactionResponse => {
  return {
    transactionId: transaction._id.toString(),
    userId: transaction.userId.toString(),
    type: transaction.type as TransactionType,
    amount: transaction.amount,
    currency: transaction.currency,
    categoryKey: transaction.categoryKey as TransactionCategoryKey,
    title: transaction.title,
    description: transaction.description ?? null,
    occurredAt: transaction.occurredAt.toISOString(),
    createdAt: transaction.createdAt.toISOString(),
    updatedAt: transaction.updatedAt.toISOString(),
  };
};

export const createTransaction = async (
  userId: string,
  payload: CreateTransactionInput,
): Promise<TransactionResponse> => {
  assertValidObjectId(userId, "User id");

  const occurredAt = payload.occurredAt ? new Date(payload.occurredAt) : new Date();
  const transaction = await TransactionModel.create({
    userId,
    type: payload.type,
    amount: payload.amount,
    currency: payload.currency ?? "INR",
    categoryKey: payload.categoryKey,
    title: payload.title,
    description: payload.description,
    occurredAt,
  });

  return toTransactionResponse(transaction);
};

export const listTransactions = async (
  userId: string,
  query: ListTransactionsQueryInput,
): Promise<ListTransactionsResponse> => {
  assertValidObjectId(userId, "User id");

  const page = query.page ?? 1;
  const limit = query.limit ?? 50;
  const skip = (page - 1) * limit;

  const filters: {
    userId: string;
    type?: TransactionType;
    categoryKey?: TransactionCategoryKey;
    occurredAt?: {
      $gte?: Date;
      $lte?: Date;
    };
  } = {
    userId,
  };

  if (query.type) {
    filters.type = query.type;
  }

  if (query.categoryKey) {
    filters.categoryKey = query.categoryKey;
  }

  const occurredAtFilter: { $gte?: Date; $lte?: Date } = {};
  if (query.from) {
    occurredAtFilter.$gte = new Date(query.from);
  }

  if (query.to) {
    occurredAtFilter.$lte = new Date(query.to);
  }

  if (Object.keys(occurredAtFilter).length > 0) {
    filters.occurredAt = occurredAtFilter;
  }

  const [transactions, total] = await Promise.all([
    TransactionModel.find(filters)
      .sort({ occurredAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    TransactionModel.countDocuments(filters),
  ]);

  return {
    items: transactions.map(toTransactionResponse),
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total,
    },
  };
};

export const getTransactionById = async (
  userId: string,
  transactionId: string,
): Promise<TransactionResponse> => {
  assertValidObjectId(userId, "User id");
  assertValidObjectId(transactionId, "Transaction id");

  const transaction = await TransactionModel.findOne({
    _id: transactionId,
    userId,
  });

  if (!transaction) {
    throw new ApiError(404, "Transaction not found");
  }

  return toTransactionResponse(transaction);
};

export const updateTransaction = async (
  userId: string,
  transactionId: string,
  payload: UpdateTransactionInput,
): Promise<TransactionResponse> => {
  assertValidObjectId(userId, "User id");
  assertValidObjectId(transactionId, "Transaction id");

  const updateData: {
    type?: TransactionType;
    amount?: number;
    currency?: string;
    categoryKey?: TransactionCategoryKey;
    title?: string;
    description?: string;
    occurredAt?: Date;
  } = {};

  if (payload.type !== undefined) {
    updateData.type = payload.type;
  }

  if (payload.amount !== undefined) {
    updateData.amount = payload.amount;
  }

  if (payload.currency !== undefined) {
    updateData.currency = payload.currency;
  }

  if (payload.categoryKey !== undefined) {
    updateData.categoryKey = payload.categoryKey;
  }

  if (payload.title !== undefined) {
    updateData.title = payload.title;
  }

  if (payload.description !== undefined) {
    updateData.description = payload.description;
  }

  if (payload.occurredAt !== undefined) {
    updateData.occurredAt = new Date(payload.occurredAt);
  }

  const transaction = await TransactionModel.findOneAndUpdate(
    {
      _id: transactionId,
      userId,
    },
    updateData,
    {
      new: true,
      runValidators: true,
    },
  );

  if (!transaction) {
    throw new ApiError(404, "Transaction not found");
  }

  return toTransactionResponse(transaction);
};

export const deleteTransaction = async (
  userId: string,
  transactionId: string,
): Promise<{ success: true }> => {
  assertValidObjectId(userId, "User id");
  assertValidObjectId(transactionId, "Transaction id");

  const transaction = await TransactionModel.findOneAndDelete({
    _id: transactionId,
    userId,
  });

  if (!transaction) {
    throw new ApiError(404, "Transaction not found");
  }

  return { success: true };
};