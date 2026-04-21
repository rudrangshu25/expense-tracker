import { RequestHandler } from "express";

import { ApiError } from "../utils/api-error";
import { verifyAccessToken } from "../utils/jwt";

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const authorizationHeader = req.header("authorization");

  if (!authorizationHeader) {
    return next(new ApiError(401, "Authorization header is required"));
  }

  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new ApiError(401, "Authorization format must be: Bearer <token>"));
  }

  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.userId;
    return next();
  } catch (_error) {
    return next(new ApiError(401, "Invalid or expired token"));
  }
};