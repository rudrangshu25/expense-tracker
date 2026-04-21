import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  createTransactionController,
  deleteTransactionController,
  getTransactionByIdController,
  listTransactionsController,
  updateTransactionController,
} from "./transaction.controller";
import { createTransactionSchema, updateTransactionSchema } from "./transaction.schemas";

const transactionRouter = Router();

transactionRouter.use(authMiddleware);
transactionRouter.get("/", listTransactionsController);
transactionRouter.post("/", validateBody(createTransactionSchema), createTransactionController);
transactionRouter.get("/:transactionId", getTransactionByIdController);
transactionRouter.patch("/:transactionId", validateBody(updateTransactionSchema), updateTransactionController);
transactionRouter.delete("/:transactionId", deleteTransactionController);

export { transactionRouter };