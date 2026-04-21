import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import { getBudgetController, updateBudgetController } from "./budget.controller";
import { updateBudgetSchema } from "./budget.schemas";

const budgetRouter = Router();

budgetRouter.use(authMiddleware);
budgetRouter.get("/", getBudgetController);
budgetRouter.patch("/", validateBody(updateBudgetSchema), updateBudgetController);

export { budgetRouter };