import type Ionicons from '@expo/vector-icons/Ionicons';

export type ChartPeriod = 'Monthly Spending' | 'Weekly Spending' | 'Yearly Spending';

export type SpendingSummary = {
  label: string;
  amount: string;
  trend: string;
  trendDirection: 'up' | 'down';
};

export type BudgetSegment = {
  id: string;
  label: string;
  percent: number;
  color: string;
};

export type CategorySpending = {
  id: string;
  name: string;
  shareLabel: string;
  amount: string;
  percent: number;
  color: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconBackgroundColor: string;
  iconColor: string;
};

export type ChartSnapshot = {
  summary: SpendingSummary;
  budgetUsedPercent: number;
  budgetSegments: BudgetSegment[];
  topCategories: CategorySpending[];
};
