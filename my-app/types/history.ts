import type Ionicons from '@expo/vector-icons/Ionicons';

export type HistoryPeriod = 'Today' | 'Weekly' | 'Monthly';
export type TransactionFilter = 'All' | 'Income' | 'Expenses';

export type HistoryFilterOption = {
  id: string;
  label: HistoryPeriod;
};

export type TransactionItem = {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  amountType: 'income' | 'expense';
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  iconBackgroundColor: string;
};

export type TransactionSection = {
  id: string;
  title: string;
  items: TransactionItem[];
};
