import type { HistoryFilterOption, TransactionFilter } from '@/types/history';

export const historyFilterOptions: HistoryFilterOption[] = [
  { id: 'period-today', label: 'Today' },
  { id: 'period-weekly', label: 'Weekly' },
  { id: 'period-monthly', label: 'Monthly' },
];

export const historyTransactionFilters: TransactionFilter[] = ['All', 'Income', 'Expenses'];