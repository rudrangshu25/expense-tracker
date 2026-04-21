import { RequestHandler } from "express";

import { ApiError } from "../../utils/api-error";
import { asyncHandler } from "../../utils/async-handler";
import { getCurrentUser, loginUser, registerUser } from "./user.service";

export const signUpController: RequestHandler = asyncHandler(async (req, res) => {
  const response = await registerUser(req.body);
  res.status(201).json(response);
});

export const signInController: RequestHandler = asyncHandler(async (req, res) => {
  const response = await loginUser(req.body);
  res.status(200).json(response);
});

export const meController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.userId;

  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const user = await getCurrentUser(userId);
  res.status(200).json({ user });
});

export const logoutController: RequestHandler = asyncHandler(async (_req, res) => {
  res.status(200).json({ success: true });
});

export const sessionController: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.userId;

  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  res.status(200).json({ userId });
});