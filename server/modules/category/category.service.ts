import { defaultCategories } from "./category.constants";
import { CategoryDocument, CategoryModel } from "./category.model";

export interface CategoryResponse {
  categoryId: string;
  key: string;
  label: string;
  icon: string;
  color: string;
  sortOrder: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

const toCategoryResponse = (category: CategoryDocument): CategoryResponse => {
  return {
    categoryId: category._id.toString(),
    key: category.key,
    label: category.label,
    icon: category.icon,
    color: category.color,
    sortOrder: category.sortOrder,
    isDefault: category.isDefault,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  };
};

export const ensureDefaultCategories = async (): Promise<void> => {
  const operations = defaultCategories.map((category) => ({
    updateOne: {
      filter: { key: category.key },
      update: { $setOnInsert: category },
      upsert: true,
    },
  }));

  if (operations.length === 0) {
    return;
  }

  await CategoryModel.bulkWrite(operations, { ordered: false });
};

export const listCategories = async (): Promise<CategoryResponse[]> => {
  await ensureDefaultCategories();

  const categories = await CategoryModel.find({})
    .sort({ sortOrder: 1, key: 1 });

  return categories.map(toCategoryResponse);
};