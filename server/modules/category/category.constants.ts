import { TransactionCategoryKey } from "../transaction/transaction.constants";

export type DefaultCategoryDefinition = {
  key: TransactionCategoryKey;
  label: string;
  icon: string;
  color: string;
  sortOrder: number;
  isDefault: true;
};

export const defaultCategories: DefaultCategoryDefinition[] = [
  {
    key: "food",
    label: "Food & Dining",
    icon: "restaurant",
    color: "#6f745f",
    sortOrder: 1,
    isDefault: true,
  },
  {
    key: "transport",
    label: "Transport",
    icon: "bus",
    color: "#6f6fc8",
    sortOrder: 2,
    isDefault: true,
  },
  {
    key: "shopping",
    label: "Shopping",
    icon: "bag-handle",
    color: "#6e6b62",
    sortOrder: 3,
    isDefault: true,
  },
  {
    key: "housing",
    label: "Housing",
    icon: "home",
    color: "#959ba5",
    sortOrder: 4,
    isDefault: true,
  },
  {
    key: "utilities",
    label: "Utilities",
    icon: "flash",
    color: "#6e8fb2",
    sortOrder: 5,
    isDefault: true,
  },
  {
    key: "health",
    label: "Health",
    icon: "medkit",
    color: "#5f8d7a",
    sortOrder: 6,
    isDefault: true,
  },
  {
    key: "entertainment",
    label: "Entertainment",
    icon: "film",
    color: "#8a6eb3",
    sortOrder: 7,
    isDefault: true,
  },
  {
    key: "other",
    label: "Other",
    icon: "apps",
    color: "#8f8f8f",
    sortOrder: 8,
    isDefault: true,
  },
];