import { RequestHandler } from "express";

import { asyncHandler } from "../../utils/async-handler";
import { listCategories } from "./category.service";

export const listCategoriesController: RequestHandler = asyncHandler(async (_req, res) => {
  const categories = await listCategories();

  res.status(200).json({ categories });
});