import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import { getUserSettingController, updateUserSettingController } from "./user-setting.controller";
import { updateUserSettingSchema } from "./user-setting.schemas";

const userSettingRouter = Router();

userSettingRouter.use(authMiddleware);
userSettingRouter.get("/", getUserSettingController);
userSettingRouter.patch("/", validateBody(updateUserSettingSchema), updateUserSettingController);

export { userSettingRouter };