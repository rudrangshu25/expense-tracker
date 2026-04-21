import { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

import { ApiError } from "../utils/api-error";

export const notFoundMiddleware: RequestHandler = (_req, _res, next) => {
  next(new ApiError(404, "Route not found"));
};

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      message: error.message,
      details: error.details ?? null,
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      message: "Validation failed",
      details: error.flatten(),
    });
    return;
  }

  console.error("Unhandled server error", error);
  res.status(500).json({ message: "Internal server error" });
};