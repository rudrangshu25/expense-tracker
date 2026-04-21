import mongoose from "mongoose";

const notificationPreferencesSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      required: true,
      default: true,
    },
    budgetAlerts: {
      type: Boolean,
      required: true,
      default: true,
    },
    weeklySummary: {
      type: Boolean,
      required: true,
      default: true,
    },
    reminders: {
      type: Boolean,
      required: true,
      default: true,
    },
    pushEnabled: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    _id: false,
  },
);

const securityPreferencesSchema = new mongoose.Schema(
  {
    biometricLock: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    _id: false,
  },
);

const userSettingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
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
    notifications: {
      type: notificationPreferencesSchema,
      required: true,
      default: () => ({}),
    },
    security: {
      type: securityPreferencesSchema,
      required: true,
      default: () => ({}),
    },
    theme: {
      type: String,
      enum: ["system", "light", "dark"],
      required: false,
    },
  },
  {
    timestamps: true,
    collection: "userSettings",
  },
);

export interface UserSettingDocument extends mongoose.InferSchemaType<typeof userSettingSchema> {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const UserSettingModel =
  (mongoose.models.UserSetting as mongoose.Model<UserSettingDocument> | undefined) ??
  mongoose.model<UserSettingDocument>("UserSetting", userSettingSchema);