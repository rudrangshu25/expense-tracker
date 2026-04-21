export type SummaryStat = {
  id: string;
  label: string;
  value: string;
  trend: string;
  trendDirection: 'up' | 'down';
};

export type QuickAmount = {
  id: string;
  amount: number;
};

export type SpendingCategory = {
  id: string;
  name: string;
  amount: string;
  progress: number;
  color: string;
};