import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    memberSince: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
    plan: {
      type: String,
      enum: ["Free Plan", "Premium Plan"],
      default: "Free Plan",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export interface UserDocument extends mongoose.InferSchemaType<typeof userSchema> {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const UserModel =
  (mongoose.models.User as mongoose.Model<UserDocument> | undefined) ??
  mongoose.model<UserDocument>("User", userSchema);