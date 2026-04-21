import mongoose from "mongoose";

import {
  budgetPeriods,
  DEFAULT_ALERT_THRESHOLD_PERCENT,
  DEFAULT_BUDGET_CURRENCY,
} from "./budget.constants";

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    monthlyLimit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    currency: {
      type: String,
      required: true,
      default: DEFAULT_BUDGET_CURRENCY,
      minlength: 3,
      maxlength: 3,
      uppercase: true,
      trim: true,
    },
    alertThresholdPercent: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: DEFAULT_ALERT_THRESHOLD_PERCENT,
    },
    period: {
      type: String,
      enum: budgetPeriods,
      required: true,
      default: "monthly",
    },
  },
  {
    timestamps: true,
  },
);

export interface BudgetDocument extends mongoose.InferSchemaType<typeof budgetSchema> {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const BudgetModel =
  (mongoose.models.Budget as mongoose.Model<BudgetDocument> | undefined) ??
  mongoose.model<BudgetDocument>("Budget", budgetSchema);