import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  logoutController,
  meController,
  sessionController,
  signInController,
  signUpController,
} from "./user.controller";
import { signInSchema, signUpSchema } from "./user.schemas";

const userAuthRouter = Router();

userAuthRouter.post("/signup", validateBody(signUpSchema), signUpController);
userAuthRouter.post("/signin", validateBody(signInSchema), signInController);
userAuthRouter.post("/logout", authMiddleware, logoutController);
userAuthRouter.get("/me", authMiddleware, meController);
userAuthRouter.get("/session", authMiddleware, sessionController);

export { userAuthRouter };