import mongoose from "mongoose";

import { ApiError } from "../../utils/api-error";
import { UpdateUserSettingInput } from "./user-setting.schemas";
import { UserSettingDocument, UserSettingModel } from "./user-setting.model";

type Theme = "system" | "light" | "dark";

export interface UserSettingResponse {
  settingId: string;
  userId: string;
  currency: string;
  notifications: {
    enabled: boolean;
    budgetAlerts: boolean;
    weeklySummary: boolean;
    reminders: boolean;
    pushEnabled: boolean;
  };
  security: {
    biometricLock: boolean;
  };
  theme: Theme | null;
  createdAt: string;
  updatedAt: string;
}

const assertValidObjectId = (value: string, fieldName: string): void => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `${fieldName} is invalid`);
  }
};

const toUserSettingResponse = (setting: UserSettingDocument): UserSettingResponse => {
  return {
    settingId: setting._id.toString(),
    userId: setting.userId.toString(),
    currency: setting.currency,
    notifications: {
      enabled: setting.notifications.enabled,
      budgetAlerts: setting.notifications.budgetAlerts,
      weeklySummary: setting.notifications.weeklySummary,
      reminders: setting.notifications.reminders,
      pushEnabled: setting.notifications.pushEnabled,
    },
    security: {
      biometricLock: setting.security.biometricLock,
    },
    theme: (setting.theme as Theme | undefined) ?? null,
    createdAt: setting.createdAt.toISOString(),
    updatedAt: setting.updatedAt.toISOString(),
  };
};

const getOrCreateUserSetting = async (userId: string): Promise<UserSettingDocument> => {
  const setting = await UserSettingModel.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true, runValidators: true },
  );

  if (!setting) {
    throw new ApiError(500, "Failed to load user settings");
  }

  return setting;
};

export const getUserSetting = async (userId: string): Promise<UserSettingResponse> => {
  assertValidObjectId(userId, "User id");

  const setting = await getOrCreateUserSetting(userId);
  return toUserSettingResponse(setting);
};

export const updateUserSetting = async (
  userId: string,
  payload: UpdateUserSettingInput,
): Promise<UserSettingResponse> => {
  assertValidObjectId(userId, "User id");

  const setData: Record<string, unknown> = {};
  const unsetData: Record<string, 1> = {};

  if (payload.currency !== undefined) {
    setData.currency = payload.currency;
  }

  if (payload.theme !== undefined) {
    if (payload.theme === null) {
      unsetData.theme = 1;
    } else {
      setData.theme = payload.theme;
    }
  }

  if (payload.notifications?.enabled !== undefined) {
    setData["notifications.enabled"] = payload.notifications.enabled;
  }

  if (payload.notifications?.budgetAlerts !== undefined) {
    setData["notifications.budgetAlerts"] = payload.notifications.budgetAlerts;
  }

  if (payload.notifications?.weeklySummary !== undefined) {
    setData["notifications.weeklySummary"] = payload.notifications.weeklySummary;
  }

  if (payload.notifications?.reminders !== undefined) {
    setData["notifications.reminders"] = payload.notifications.reminders;
  }

  if (payload.notifications?.pushEnabled !== undefined) {
    setData["notifications.pushEnabled"] = payload.notifications.pushEnabled;
  }

  if (payload.security?.biometricLock !== undefined) {
    setData["security.biometricLock"] = payload.security.biometricLock;
  }

  if (Object.keys(setData).length === 0 && Object.keys(unsetData).length === 0) {
    throw new ApiError(400, "At least one setting field is required");
  }

  const updateOperation: {
    $setOnInsert: { userId: string };
    $set?: Record<string, unknown>;
    $unset?: Record<string, 1>;
  } = {
    $setOnInsert: { userId },
  };

  if (Object.keys(setData).length > 0) {
    updateOperation.$set = setData;
  }

  if (Object.keys(unsetData).length > 0) {
    updateOperation.$unset = unsetData;
  }

  const setting = await UserSettingModel.findOneAndUpdate(
    { userId },
    updateOperation,
    {
      new: true,
      upsert: true,
      runValidators: true,
    },
  );

  if (!setting) {
    throw new ApiError(500, "Failed to update user settings");
  }

  return toUserSettingResponse(setting);
};