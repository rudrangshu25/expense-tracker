export type CategoryDto = {
  categoryId: string;
  key: string;
  label: string;
  icon: string;
  color: string;
  sortOrder: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ListCategoriesResponseDto = {
  categories: CategoryDto[];
};