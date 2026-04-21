import mongoose from "mongoose";

import { transactionCategoryKeys, transactionTypes } from "./transaction.constants";

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: transactionTypes,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    currency: {
      type: String,
      required: true,
      default: "INR",
      minlength: 3,
      maxlength: 3,
      uppercase: true,
      trim: true,
    },
    categoryKey: {
      type: String,
      enum: transactionCategoryKeys,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 280,
    },
    occurredAt: {
      type: Date,
      required: true,
      default: () => new Date(),
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

transactionSchema.index({ userId: 1, occurredAt: -1 });
transactionSchema.index({ userId: 1, categoryKey: 1, occurredAt: -1 });
transactionSchema.index({ userId: 1, type: 1, occurredAt: -1 });

export interface TransactionDocument extends mongoose.InferSchemaType<typeof transactionSchema> {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const TransactionModel =
  (mongoose.models.Transaction as mongoose.Model<TransactionDocument> | undefined) ??
  mongoose.model<TransactionDocument>("Transaction", transactionSchema);