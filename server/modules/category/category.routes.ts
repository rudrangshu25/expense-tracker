import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { listCategoriesController } from "./category.controller";

const categoryRouter = Router();

categoryRouter.use(authMiddleware);
categoryRouter.get("/", listCategoriesController);

export { categoryRouter };