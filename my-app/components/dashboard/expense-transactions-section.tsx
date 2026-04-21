import type { TransactionManagementSectionProps } from './transaction-management-section';
import { TransactionManagementSection } from './transaction-management-section';

type ExpenseTransactionsSectionProps = Omit<TransactionManagementSectionProps, 'title' | 'emptyMessage'>;

export function ExpenseTransactionsSection(props: ExpenseTransactionsSectionProps) {
  return <TransactionManagementSection {...props} title="Expense Transactions" emptyMessage="No expense records yet." />;
}