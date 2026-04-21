import type { TransactionManagementSectionProps } from './transaction-management-section';
import { TransactionManagementSection } from './transaction-management-section';

type IncomeTransactionsSectionProps = Omit<TransactionManagementSectionProps, 'title' | 'emptyMessage'>;

export function IncomeTransactionsSection(props: IncomeTransactionsSectionProps) {
  return <TransactionManagementSection {...props} title="Income Transactions" emptyMessage="No income records yet." />;
}