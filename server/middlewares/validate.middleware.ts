import { RequestHandler } from "express";
import { z } from "zod";

import { ApiError } from "../utils/api-error";

export const validateBody = <TSchema extends z.ZodTypeAny>(schema: TSchema): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(new ApiError(400, "Validation failed", result.error.flatten()));
      return;
    }

    req.body = result.data;
    next();
  };
};