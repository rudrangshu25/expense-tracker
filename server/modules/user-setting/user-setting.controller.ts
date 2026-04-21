import { RequestHandler } from "express";

import { ApiError } from "../../utils/api-error";
import { asyncHandler } from "../../utils/async-handler";
import { getUserSetting, updateUserSetting } from "./user-setting.service";

const getAuthorizedUserId = (userId?: string): string => {
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  return userId;
};

export const getUserSettingController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const settings = await getUserSetting(userId);

  res.status(200).json({ settings });
});

export const updateUserSettingController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = getAuthorizedUserId(req.userId);
  const settings = await updateUserSetting(userId, req.body);

  res.status(200).json({ settings });
});